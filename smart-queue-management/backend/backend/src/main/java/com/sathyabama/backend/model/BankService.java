package com.sathyabama.backend.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "bank_services")
public class BankService {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "code", nullable = false, unique = true, length = 5)
    private String code;

    @Column(name = "name", nullable = false, length = 100)
    private String name;

    @Column(name = "description", length = 255)
    private String description;

    @Column(name = "base_minutes", nullable = false)
    private int baseMinutes;

    @Column(name = "requires_amount", nullable = false)
    private boolean requiresAmount;

    @Column(name = "active", nullable = false)
    private boolean active = true;

    public Long getId() { return id; }
    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public int getBaseMinutes() { return baseMinutes; }
    public void setBaseMinutes(int baseMinutes) { this.baseMinutes = baseMinutes; }
    public boolean isRequiresAmount() { return requiresAmount; }
    public void setRequiresAmount(boolean requiresAmount) { this.requiresAmount = requiresAmount; }
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
}
