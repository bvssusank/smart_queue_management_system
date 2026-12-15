package com.sathyabama.backend.repository;

import com.sathyabama.backend.model.Counter;
import com.sathyabama.backend.model.CounterStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface CounterRepository extends JpaRepository<Counter, Long> {

    List<Counter> findAllByOrderByNumberAsc();

    List<Counter> findByStatusNot(CounterStatus status);

    boolean existsByNumber(int number);

    Optional<Counter> findByAssignedStaffId(Long staffId);

    /** Reads only the id, so the counter row itself is not loaded before it is locked. */
    @Query("select c.id from Counter c where c.assignedStaff.id = :staffId")
    Optional<Long> findCounterIdByStaffId(@Param("staffId") Long staffId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select c from Counter c where c.id = :id")
    Optional<Counter> findByIdForUpdate(@Param("id") Long id);
}
