
package com.nexora.bank.service;

import com.nexora.bank.entity.Account;
import com.nexora.bank.entity.Customer;
import com.nexora.bank.repository.AccountRepository;
import com.nexora.bank.repository.CustomerRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.security.SecureRandom;
import java.util.List;

@Service
public class AccountService {

    private final AccountRepository accountRepository;
    private final CustomerRepository customerRepository;
    private final SecureRandom random = new SecureRandom();

    public AccountService(
            AccountRepository accountRepository,
            CustomerRepository customerRepository) {
        this.accountRepository = accountRepository;
        this.customerRepository = customerRepository;
    }

    @Transactional
    public Account createAccount(
            String email,
            Account.AccountType accountType) {

        Customer customer = customerRepository.findByEmail(email)
                .orElseThrow(() ->
                        new IllegalArgumentException("Customer not found"));

        if (accountType == null) {
            throw new IllegalArgumentException("Account type is required");
        }

        String accountNumber;

        do {
            accountNumber = String.format(
                    "%012d",
                    random.nextLong(1_000_000_000_000L)
            );
        } while (
                accountRepository.findByAccountNumber(accountNumber).isPresent()
        );

        Account account = new Account();
        account.setAccountNumber(accountNumber);
        account.setCustomer(customer);
        account.setAccountType(accountType);
        account.setBalance(BigDecimal.ZERO);
        account.setStatus("ACTIVE");

        return accountRepository.save(account);
    }

    public List<Account> getMyAccounts(String email) {

        Customer customer = customerRepository.findByEmail(email)
                .orElseThrow(() ->
                        new IllegalArgumentException("Customer not found"));

        return accountRepository.findByCustomer_CustomerId(
                customer.getCustomerId()
        );
    }

    public Account getAccountByNumber(String accountNumber) {
        return accountRepository.findByAccountNumber(accountNumber)
                .orElseThrow(() ->
                        new IllegalArgumentException("Account not found"));
    }
}
