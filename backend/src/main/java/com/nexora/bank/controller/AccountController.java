
package com.nexora.bank.controller;

import com.nexora.bank.dto.AccountResponse;
import com.nexora.bank.entity.Account;
import com.nexora.bank.service.AccountService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/accounts")
public class AccountController {

    private final AccountService accountService;

    public AccountController(AccountService accountService) {
        this.accountService = accountService;
    }

    @PostMapping("/create")
    public ResponseEntity<?> createAccount(
            @RequestBody Map<String, String> request,
            Authentication authentication) {

        try {
            String accountTypeValue = request.get("accountType");

            if (accountTypeValue == null || accountTypeValue.isBlank()) {
                return ResponseEntity.badRequest()
                        .body("Account type is required");
            }

            Account.AccountType accountType =
                    Account.AccountType.valueOf(
                            accountTypeValue.toUpperCase()
                    );

            Account account = accountService.createAccount(
                    authentication.getName(),
                    accountType
            );

            AccountResponse response = new AccountResponse(
                    account.getAccountId(),
                    account.getAccountNumber(),
                    account.getAccountType().name(),
                    account.getBalance(),
                    account.getStatus()
            );

            return ResponseEntity.status(HttpStatus.CREATED).body(response);

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/my-accounts")
    public ResponseEntity<List<AccountResponse>> getMyAccounts(
            Authentication authentication) {

        List<AccountResponse> accounts =
                accountService.getMyAccounts(authentication.getName())
                        .stream()
                        .map(account -> new AccountResponse(
                                account.getAccountId(),
                                account.getAccountNumber(),
                                account.getAccountType().name(),
                                account.getBalance(),
                                account.getStatus()
                        ))
                        .toList();

        return ResponseEntity.ok(accounts);
    }
}
