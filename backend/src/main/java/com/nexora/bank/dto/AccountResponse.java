
package com.nexora.bank.dto;

import java.math.BigDecimal;

public class AccountResponse {

    private Long accountId;
    private String accountNumber;
    private String accountType;
    private BigDecimal balance;
    private String status;

    public AccountResponse(
            Long accountId,
            String accountNumber,
            String accountType,
            BigDecimal balance,
            String status) {

        this.accountId = accountId;
        this.accountNumber = accountNumber;
        this.accountType = accountType;
        this.balance = balance;
        this.status = status;
    }

    public Long getAccountId() {
        return accountId;
    }

    public String getAccountNumber() {
        return accountNumber;
    }

    public String getAccountType() {
        return accountType;
    }

    public BigDecimal getBalance() {
        return balance;
    }

    public String getStatus() {
        return status;
    }
}
