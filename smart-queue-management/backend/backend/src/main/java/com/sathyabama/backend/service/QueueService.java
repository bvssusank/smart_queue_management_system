package com.sathyabama.backend.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.PriorityQueue;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.sathyabama.backend.dto.Dtos.AdminQueue;
import com.sathyabama.backend.dto.Dtos.AdminStats;
import com.sathyabama.backend.dto.Dtos.CounterResponse;
import com.sathyabama.backend.dto.Dtos.QueueInfo;
import com.sathyabama.backend.dto.Dtos.ServiceResponse;
import com.sathyabama.backend.dto.Dtos.StaffDashboard;
import com.sathyabama.backend.dto.Dtos.TokenRequest;
import com.sathyabama.backend.dto.Dtos.TokenResponse;
import com.sathyabama.backend.exception.ApiException;
import com.sathyabama.backend.model.BankService;
import com.sathyabama.backend.model.Counter;
import com.sathyabama.backend.model.CounterStatus;
import com.sathyabama.backend.model.Role;
import com.sathyabama.backend.model.Token;
import com.sathyabama.backend.model.TokenStatus;
import com.sathyabama.backend.model.User;
import com.sathyabama.backend.repository.BankServiceRepository;
import com.sathyabama.backend.repository.CounterRepository;
import com.sathyabama.backend.repository.TokenRepository;
import com.sathyabama.backend.repository.UserRepository;

/**
 * All queue rules live here: token creation, FIFO order, counter allocation and waiting-time estimates.
 * The backend is the single source of truth for queue position and estimated wait.
 */
@Service
public class QueueService {

    private static final List<TokenStatus> ACTIVE_STATUSES = List.of(TokenStatus.WAITING, TokenStatus.SERVING);

    // Extra minutes added to a deposit/withdrawal depending on the amount (in rupees).
    private static final BigDecimal LIMIT_SMALL = new BigDecimal("10000");
    private static final BigDecimal LIMIT_MEDIUM = new BigDecimal("50000");
    private static final BigDecimal LIMIT_LARGE = new BigDecimal("200000");

    private record Estimate(int position, int ahead, Integer waitMinutes) {
    }

    private final TokenRepository tokenRepository;
    private final BankServiceRepository serviceRepository;
    private final CounterRepository counterRepository;
    private final UserRepository userRepository;

    public QueueService(TokenRepository tokenRepository,
                        BankServiceRepository serviceRepository,
                        CounterRepository counterRepository,
                        UserRepository userRepository) {
        this.tokenRepository = tokenRepository;
        this.serviceRepository = serviceRepository;
        this.counterRepository = counterRepository;
        this.userRepository = userRepository;
    }

    // ------------------------------------------------------------------ customer

    @Transactional(readOnly = true)
    public List<ServiceResponse> listServices() {
        return serviceRepository.findByActiveTrueOrderByIdAsc().stream()
                .map(s -> new ServiceResponse(s.getId(), s.getCode(), s.getName(), s.getDescription(),
                        s.getBaseMinutes(), s.isRequiresAmount()))
                .toList();
    }

    @Transactional
    public TokenResponse generateToken(User customer, TokenRequest request) {
        // Lock the customer row so a double click cannot create two tokens.
        User lockedCustomer = userRepository.findByIdForUpdate(customer.getId())
                .orElseThrow(() -> ApiException.unauthorized("Please log in again."));
        if (tokenRepository.existsByCustomerIdAndStatusIn(lockedCustomer.getId(), ACTIVE_STATUSES)) {
            throw ApiException.conflict("You already have an active token. Finish it before taking a new one.");
        }

        // Lock the service row so token numbers for that service are never duplicated.
        BankService service = serviceRepository.findByIdForUpdate(request.serviceId())
                .filter(BankService::isActive)
                .orElseThrow(() -> ApiException.notFound("That service is not available."));

        BigDecimal amount = null;
        if (service.isRequiresAmount()) {
            if (request.amount() == null || request.amount().signum() <= 0) {
                throw ApiException.badRequest("Enter an amount greater than zero for " + service.getName() + ".");
            }
            amount = request.amount().setScale(2, RoundingMode.HALF_UP);
        }

        LocalDate today = LocalDate.now();
        int sequence = tokenRepository.findMaxSequence(service.getId(), today) + 1;

        Token token = new Token();
        token.setService(service);
        token.setCustomer(lockedCustomer);
        token.setAmount(amount);
        token.setTokenDate(today);
        token.setSequenceNo(sequence);
        token.setTokenNumber(service.getCode() + "-" + String.format("%03d", sequence));
        token.setEstimatedMinutes(estimateServiceMinutes(service, amount));
        token.setStatus(TokenStatus.WAITING);
        tokenRepository.save(token);

        return toResponse(token, estimateFor(token));
    }

    @Transactional(readOnly = true)
    public Optional<TokenResponse> currentToken(User customer) {
        return tokenRepository.findFirstByCustomerIdOrderByIdDesc(customer.getId())
                .map(token -> toResponse(token, estimateFor(token)));
    }

    @Transactional(readOnly = true)
    public QueueInfo queueInfo() {
        return new QueueInfo(
                (int) tokenRepository.countByStatus(TokenStatus.WAITING),
                (int) tokenRepository.countByStatus(TokenStatus.SERVING),
                activeCounters().size());
    }

    // ------------------------------------------------------------------ staff

    @Transactional(readOnly = true)
    public StaffDashboard staffDashboard(User staff) {
        return buildDashboard(staff.getId());
    }

    @Transactional
    public StaffDashboard callNext(User staff) {
        Counter counter = lockStaffCounter(staff);
        if (counter.getStatus() == CounterStatus.INACTIVE) {
            throw ApiException.conflict("Your counter is inactive. Ask an admin to activate it.");
        }
        if (counter.getStatus() == CounterStatus.SERVING) {
            throw ApiException.conflict("Finish serving the current customer first.");
        }

        BankService assignedService = counter.getAssignedService();
        Token token;
        if (assignedService != null) {
            token = tokenRepository.findFirstByStatusAndServiceIdOrderByIdAsc(TokenStatus.WAITING, assignedService.getId())
                    .orElseThrow(() -> ApiException.conflict("No customers are waiting for " + assignedService.getName() + "."));
        } else {
            token = tokenRepository.findFirstByStatusOrderByIdAsc(TokenStatus.WAITING)
                    .orElseThrow(() -> ApiException.conflict("No customers are waiting."));
        }

        token.setStatus(TokenStatus.SERVING);
        token.setCounter(counter);
        token.setCalledAt(LocalDateTime.now());
        counter.setStatus(CounterStatus.SERVING);
        return buildDashboard(staff.getId());
    }

    @Transactional
    public StaffDashboard complete(User staff) {
        Counter counter = lockStaffCounter(staff);
        Token token = tokenRepository.findFirstByCounterIdAndStatus(counter.getId(), TokenStatus.SERVING)
                .orElseThrow(() -> ApiException.conflict("No customer is being served at your counter."));
        token.setStatus(TokenStatus.COMPLETED);
        token.setCompletedAt(LocalDateTime.now());
        counter.setStatus(CounterStatus.AVAILABLE);
        return buildDashboard(staff.getId());
    }

    // ------------------------------------------------------------------ admin

    @Transactional(readOnly = true)
    public AdminQueue adminQueue() {
        List<Token> serving = tokenRepository.findByStatus(TokenStatus.SERVING).stream()
                .sorted(Comparator.comparingInt((Token t) -> t.getCounter() == null ? 0 : t.getCounter().getNumber()))
                .toList();
        List<Token> waiting = tokenRepository.findByStatusOrderByIdAsc(TokenStatus.WAITING);
        Map<Long, Estimate> estimates = estimateWaiting(waiting);
        return new AdminQueue(
                serving.stream().map(t -> toResponse(t, null)).toList(),
                waiting.stream().map(t -> toResponse(t, estimates.get(t.getId()))).toList());
    }

    @Transactional(readOnly = true)
    public AdminStats adminStats() {
        return new AdminStats(
                tokenRepository.countByStatus(TokenStatus.WAITING),
                tokenRepository.countByStatus(TokenStatus.SERVING),
                tokenRepository.countByStatusAndTokenDate(TokenStatus.COMPLETED, LocalDate.now()),
                userRepository.countByRole(Role.CUSTOMER),
                userRepository.countByRole(Role.STAFF),
                activeCounters().size());
    }

    /** Must be called inside a transaction. */
    public CounterResponse counterResponse(Counter counter) {
        User staff = counter.getAssignedStaff();
        BankService service = counter.getAssignedService();
        String current = tokenRepository.findFirstByCounterIdAndStatus(counter.getId(), TokenStatus.SERVING)
                .map(Token::getTokenNumber)
                .orElse(null);
        return new CounterResponse(
                counter.getId(),
                counter.getNumber(),
                counter.getName(),
                counter.getStatus(),
                staff == null ? null : staff.getId(),
                staff == null ? null : staff.getFullName(),
                service == null ? null : service.getId(),
                service == null ? null : service.getName(),
                service == null ? null : service.getCode(),
                current);
    }

    // ------------------------------------------------------------------ helpers

    /** Finds and locks the counter of this staff member, so two clicks cannot change it at the same time. */
    private Counter lockStaffCounter(User staff) {
        Long counterId = counterRepository.findCounterIdByStaffId(staff.getId())
                .orElseThrow(() -> ApiException.conflict("You are not assigned to a counter. Ask an admin to assign you."));
        return counterRepository.findByIdForUpdate(counterId)
                .orElseThrow(() -> ApiException.notFound("Counter not found."));
    }

    private StaffDashboard buildDashboard(Long staffId) {
        Counter counter = counterRepository.findCounterIdByStaffId(staffId)
                .flatMap(counterRepository::findById)
                .orElse(null);

        TokenResponse current = null;
        if (counter != null) {
            current = tokenRepository.findFirstByCounterIdAndStatus(counter.getId(), TokenStatus.SERVING)
                    .map(t -> toResponse(t, null))
                    .orElse(null);
        }

        List<Token> waiting;
        if (counter != null && counter.getAssignedService() != null) {
            waiting = tokenRepository.findByStatusAndServiceIdOrderByIdAsc(
                    TokenStatus.WAITING, counter.getAssignedService().getId());
        } else {
            waiting = tokenRepository.findByStatusOrderByIdAsc(TokenStatus.WAITING);
        }

        Map<Long, Estimate> estimates = estimateWaiting(waiting);
        List<TokenResponse> waitingResponses = waiting.stream()
                .map(t -> toResponse(t, estimates.get(t.getId())))
                .toList();

        return new StaffDashboard(counter == null ? null : counterResponse(counter), current, waitingResponses);
    }

    /** Counters that can serve customers right now: not inactive and with a staff member assigned. */
    private List<Counter> activeCounters() {
        return counterRepository.findByStatusNot(CounterStatus.INACTIVE).stream()
                .filter(c -> c.getAssignedStaff() != null)
                .toList();
    }

    private Estimate estimateFor(Token token) {
        if (token.getStatus() != TokenStatus.WAITING) {
            return null;
        }
        List<Token> waiting = tokenRepository.findByStatusAndServiceIdOrderByIdAsc(
                TokenStatus.WAITING, token.getService().getId());
        return estimateWaiting(waiting).get(token.getId());
    }

    /**
     * Estimated wait = minutes until a counter assigned to each token's service becomes free, in FIFO order.
     */
    private Map<Long, Estimate> estimateWaiting(List<Token> waiting) {
        Map<Long, Estimate> result = new HashMap<>();

        Map<Long, Token> servingByCounter = new HashMap<>();
        for (Token serving : tokenRepository.findByStatus(TokenStatus.SERVING)) {
            if (serving.getCounter() != null) {
                servingByCounter.put(serving.getCounter().getId(), serving);
            }
        }

        List<Counter> active = activeCounters();
        LocalDateTime now = LocalDateTime.now();

        // Group waiting tokens by serviceId so wait times reflect counters handling that service
        Map<Long, List<Token>> waitingByService = new HashMap<>();
        for (Token token : waiting) {
            waitingByService.computeIfAbsent(token.getService().getId(), k -> new java.util.ArrayList<>()).add(token);
        }

        for (Map.Entry<Long, List<Token>> entry : waitingByService.entrySet()) {
            Long serviceId = entry.getKey();
            PriorityQueue<Integer> freeAt = new PriorityQueue<>();
            for (Counter counter : active) {
                BankService assigned = counter.getAssignedService();
                if (assigned == null || Objects.equals(assigned.getId(), serviceId)) {
                    Token serving = servingByCounter.get(counter.getId());
                    if (serving == null || serving.getCalledAt() == null) {
                        freeAt.add(0);
                    } else {
                        long elapsed = Duration.between(serving.getCalledAt(), now).toMinutes();
                        freeAt.add((int) Math.max(1, serving.getEstimatedMinutes() - elapsed));
                    }
                }
            }

            int position = 0;
            for (Token token : entry.getValue()) {
                position++;
                Integer wait = null;
                if (!freeAt.isEmpty()) {
                    int start = freeAt.poll();
                    wait = start;
                    freeAt.add(start + token.getEstimatedMinutes());
                }
                result.put(token.getId(), new Estimate(position, position - 1, wait));
            }
        }
        return result;
    }

    static int estimateServiceMinutes(BankService service, BigDecimal amount) {
        int minutes = service.getBaseMinutes();
        if (service.isRequiresAmount() && amount != null) {
            if (amount.compareTo(LIMIT_LARGE) > 0) {
                minutes += 15;
            } else if (amount.compareTo(LIMIT_MEDIUM) > 0) {
                minutes += 7;
            } else if (amount.compareTo(LIMIT_SMALL) > 0) {
                minutes += 3;
            }
        }
        return minutes;
    }

    private TokenResponse toResponse(Token token, Estimate estimate) {
        int position = 0;
        int ahead = 0;
        Integer wait = 0;
        if (token.getStatus() == TokenStatus.WAITING && estimate != null) {
            position = estimate.position();
            ahead = estimate.ahead();
            wait = estimate.waitMinutes();
        }
        Integer counterNumber = null;
        if (token.getCounter() != null) {
            counterNumber = token.getCounter().getNumber();
        }
        BankService service = token.getService();
        return new TokenResponse(
                token.getId(),
                token.getTokenNumber(),
                service.getName(),
                service.getCode(),
                token.getAmount(),
                token.getStatus(),
                position,
                ahead,
                wait,
                token.getEstimatedMinutes(),
                counterNumber,
                token.getCustomer().getFullName(),
                token.getCreatedAt(),
                token.getCalledAt(),
                token.getCompletedAt());
    }
}