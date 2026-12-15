package com.sathyabama.backend.repository;

import com.sathyabama.backend.model.BankService;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface BankServiceRepository extends JpaRepository<BankService, Long> {

    List<BankService> findByActiveTrueOrderByIdAsc();

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select s from BankService s where s.id = :id")
    Optional<BankService> findByIdForUpdate(@Param("id") Long id);
}
