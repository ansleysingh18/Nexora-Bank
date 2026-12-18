
package com.nexora.bank.controller;

import com.nexora.bank.dto.MoneyRequest;
import com.nexora.bank.dto.TransferRequest;
import com.nexora.bank.entity.Account;
import com.nexora.bank.service.BankingService;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/banking")
@CrossOrigin(origins = "http://localhost:5173")
public class BankingController {

    private final BankingService bankingService;

    public BankingController(BankingService bankingService) {
        this.bankingService = bankingService;
    }

    @PostMapping("/deposit")
    public ResponseEntity<?> deposit(
            @RequestBody MoneyRequest request,
            Authentication authentication) {

        try {
            Account account = bankingService.deposit(
                    request.getAccountNumber(),
                    request.getAmount(),
                    authentication.getName()
            );

            return ResponseEntity.ok(Map.of(
                    "message", "Deposit successful",
                    "accountNumber", account.getAccountNumber(),
                    "balance", account.getBalance()
            ));

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/withdraw")
    public ResponseEntity<?> withdraw(
            @RequestBody MoneyRequest request,
            Authentication authentication) {

        try {
            Account account = bankingService.withdraw(
                    request.getAccountNumber(),
                    request.getAmount(),
                    authentication.getName()
            );

            return ResponseEntity.ok(Map.of(
                    "message", "Withdrawal successful",
                    "accountNumber", account.getAccountNumber(),
                    "balance", account.getBalance()
            ));

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/transfer")
    public ResponseEntity<?> transfer(
            @RequestBody TransferRequest request,
            Authentication authentication) {

        try {
            bankingService.transfer(
                    request.getFromAccountNumber(),
                    request.getToAccountNumber(),
                    request.getAmount(),
                    authentication.getName()
            );

            return ResponseEntity.ok(
                    Map.of("message", "Transfer successful")
            );

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", e.getMessage()));
        }
    }
}
