
package com.nexora.bank.service;

import com.nexora.bank.entity.Account;
import com.nexora.bank.entity.BankTransaction;
import com.nexora.bank.repository.AccountRepository;
import com.nexora.bank.repository.TransactionRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

@Service
public class BankingService {

    private final AccountRepository accountRepository;
    private final TransactionRepository transactionRepository;

    public BankingService(
            AccountRepository accountRepository,
            TransactionRepository transactionRepository) {
        this.accountRepository = accountRepository;
        this.transactionRepository = transactionRepository;
    }

    @Transactional
    public Account deposit(
            String accountNumber,
            BigDecimal amount,
            String email) {

        validateAmount(amount);

        Account account = getActiveAccount(accountNumber);
        validateOwnership(account, email);

        account.setBalance(account.getBalance().add(amount));

        saveTransaction(
                account,
                BankTransaction.TransactionType.DEPOSIT,
                amount,
                "Money deposited"
        );

        return accountRepository.save(account);
    }

    @Transactional
    public Account withdraw(
            String accountNumber,
            BigDecimal amount,
            String email) {

        validateAmount(amount);

        Account account = getActiveAccount(accountNumber);
        validateOwnership(account, email);

        if (account.getBalance().compareTo(amount) < 0) {
            throw new IllegalArgumentException("Insufficient balance");
        }

        account.setBalance(account.getBalance().subtract(amount));

        saveTransaction(
                account,
                BankTransaction.TransactionType.WITHDRAW,
                amount,
                "Money withdrawn"
        );

        return accountRepository.save(account);
    }

    @Transactional
    public void transfer(
            String fromAccountNumber,
            String toAccountNumber,
            BigDecimal amount,
            String email) {

        validateAmount(amount);

        if (fromAccountNumber == null ||
                toAccountNumber == null ||
                fromAccountNumber.equals(toAccountNumber)) {
            throw new IllegalArgumentException(
                    "Invalid sender or receiver account"
            );
        }

        String firstNumber =
                fromAccountNumber.compareTo(toAccountNumber) < 0
                        ? fromAccountNumber : toAccountNumber;

        String secondNumber =
                fromAccountNumber.compareTo(toAccountNumber) < 0
                        ? toAccountNumber : fromAccountNumber;

        Account first = getActiveAccount(firstNumber);
        Account second = getActiveAccount(secondNumber);

        Account sender = fromAccountNumber.equals(firstNumber)
                ? first : second;

        Account receiver = toAccountNumber.equals(firstNumber)
                ? first : second;

        validateOwnership(sender, email);

        if (sender.getBalance().compareTo(amount) < 0) {
            throw new IllegalArgumentException("Insufficient balance");
        }

        sender.setBalance(sender.getBalance().subtract(amount));
        receiver.setBalance(receiver.getBalance().add(amount));

        saveTransaction(
                sender,
                BankTransaction.TransactionType.TRANSFER,
                amount,
                "Transfer to " + toAccountNumber
        );

        saveTransaction(
                receiver,
                BankTransaction.TransactionType.TRANSFER,
                amount,
                "Transfer from " + fromAccountNumber
        );

        accountRepository.save(sender);
        accountRepository.save(receiver);
    }

    private void validateOwnership(Account account, String email) {

        if (email == null ||
                account.getCustomer() == null ||
                !account.getCustomer().getEmail().equalsIgnoreCase(email)) {

            throw new IllegalArgumentException(
                    "You are not authorized to use this account"
            );
        }
    }

    private Account getActiveAccount(String accountNumber) {

        Account account = accountRepository
                .findByAccountNumberForUpdate(accountNumber)
                .orElseThrow(() ->
                        new IllegalArgumentException("Account not found"));

        if (!"ACTIVE".equals(account.getStatus())) {
            throw new IllegalArgumentException("Account is not active");
        }

        return account;
    }

    private void validateAmount(BigDecimal amount) {

        if (amount == null ||
                amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException(
                    "Amount must be greater than zero"
            );
        }

        if (amount.scale() > 2) {
            throw new IllegalArgumentException(
                    "Amount cannot have more than two decimal places"
            );
        }
    }

    private void saveTransaction(
            Account account,
            BankTransaction.TransactionType type,
            BigDecimal amount,
            String description) {

        BankTransaction transaction = new BankTransaction();

        transaction.setAccount(account);
        transaction.setTransactionType(type);
        transaction.setAmount(amount);
        transaction.setDescription(description);

        transactionRepository.save(transaction);
    }
}
