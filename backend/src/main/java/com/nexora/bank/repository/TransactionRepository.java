
package com.nexora.bank.repository;

import com.nexora.bank.entity.BankTransaction;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TransactionRepository
        extends JpaRepository<BankTransaction, Long> {

    List<BankTransaction> findByAccount_AccountIdOrderByTransactionDateDesc(
            Long accountId
    );

    List<BankTransaction> findByAccount_Customer_EmailIgnoreCaseOrderByTransactionDateDesc(
            String email
    );
}
