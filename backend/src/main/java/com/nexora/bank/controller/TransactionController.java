
package com.nexora.bank.controller;

import com.nexora.bank.dto.TransactionResponse;
import com.nexora.bank.service.TransactionService;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/transactions")
@CrossOrigin(origins = "http://localhost:5173")
public class TransactionController {

    private final TransactionService transactionService;

    public TransactionController(
            TransactionService transactionService) {
        this.transactionService = transactionService;
    }

    @GetMapping("/my-transactions")
    public ResponseEntity<List<TransactionResponse>> getMyTransactions(
            Authentication authentication) {

        List<TransactionResponse> transactions =
                transactionService
                        .getCustomerTransactions(authentication.getName())
                        .stream()
                        .map(transaction -> new TransactionResponse(
                                transaction.getTransactionId(),
                                transaction.getTransactionType().name(),
                                transaction.getAmount(),
                                transaction.getDescription(),
                                transaction.getTransactionDate()
                        ))
                        .toList();

        return ResponseEntity.ok(transactions);
    }
}
