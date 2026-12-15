package com.sathyabama.backend.repository;

import java.time.LocalDate;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.jpa.repository.QueryHints;
import org.springframework.data.repository.query.Param;

import com.sathyabama.backend.model.Token;
import com.sathyabama.backend.model.TokenStatus;

import jakarta.persistence.LockModeType;
import jakarta.persistence.QueryHint;

public interface TokenRepository extends JpaRepository<Token, Long> {

    boolean existsByCustomerIdAndStatusIn(Long customerId, Collection<TokenStatus> statuses);

    Optional<Token> findFirstByCustomerIdOrderByIdDesc(Long customerId);

    List<Token> findByStatusOrderByIdAsc(TokenStatus status);

    List<Token> findByStatusAndServiceIdOrderByIdAsc(TokenStatus status, Long serviceId);

    List<Token> findByStatus(TokenStatus status);

    long countByStatus(TokenStatus status);

    long countByStatusAndTokenDate(TokenStatus status, LocalDate tokenDate);

    Optional<Token> findFirstByCounterIdAndStatus(Long counterId, TokenStatus status);

    @Query("select coalesce(max(t.sequenceNo), 0) from Token t where t.service.id = :serviceId and t.tokenDate = :date")
    Integer findMaxSequence(@Param("serviceId") Long serviceId, @Param("date") LocalDate date);

    /**
     * Oldest waiting token (FIFO), locked for this transaction.
     * Rows already locked by another counter are skipped, so two counters never get the same token.
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @QueryHints(@QueryHint(name = "jakarta.persistence.lock.timeout", value = "-2"))
    Optional<Token> findFirstByStatusOrderByIdAsc(TokenStatus status);

    /**
     * Oldest waiting token (FIFO) for a specific assigned service, locked for this transaction.
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @QueryHints(@QueryHint(name = "jakarta.persistence.lock.timeout", value = "-2"))
    Optional<Token> findFirstByStatusAndServiceIdOrderByIdAsc(TokenStatus status, Long serviceId);
}