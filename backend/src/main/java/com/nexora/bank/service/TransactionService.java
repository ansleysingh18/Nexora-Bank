
package com.nexora.bank.service;

import com.nexora.bank.entity.BankTransaction;
import com.nexora.bank.repository.TransactionRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class TransactionService {

    private final TransactionRepository transactionRepository;

    public TransactionService(
            TransactionRepository transactionRepository) {
        this.transactionRepository = transactionRepository;
    }

    @Transactional(readOnly = true)
    public List<BankTransaction> getCustomerTransactions(String email) {

        if (email == null || email.isBlank()) {
            throw new IllegalArgumentException(
                    "Customer authentication required"
            );
        }

        return transactionRepository
                .findByAccount_Customer_EmailIgnoreCaseOrderByTransactionDateDesc(
                        email
                );
    }
}
