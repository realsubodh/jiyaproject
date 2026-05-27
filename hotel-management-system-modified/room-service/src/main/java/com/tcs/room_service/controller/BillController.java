package com.tcs.room_service.controller;

import com.tcs.room_service.entity.Bill;
import com.tcs.room_service.service.BillService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api/bills")
public class BillController {
    private final BillService billService;

    public BillController(BillService billService) {
        this.billService = billService;
    }

    @PostMapping
    public ResponseEntity<Bill> createBill(@RequestBody Bill bill) {
        return ResponseEntity.ok(billService.createBill(bill));
    }

    @GetMapping("/reservation/{reservationId}")
    public ResponseEntity<Bill> getBillByReservation(@PathVariable Long reservationId) {
        return ResponseEntity.ok(billService.getBillByReservation(reservationId));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Bill>> getBillsByUser(@PathVariable Long userId) {
        return ResponseEntity.ok(billService.getBillsByUser(userId));
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<Bill>> getAllBills() {
        return ResponseEntity.ok(billService.getAllBills());
    }

    @PatchMapping("/{billId}/payment")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Bill> updatePayment(@PathVariable Long billId,
                                               @RequestBody Map<String, Object> body) {
        String status = (String) body.get("paymentStatus");
        Double extra = body.get("additionalCharges") != null ?
                ((Number) body.get("additionalCharges")).doubleValue() : null;
        return ResponseEntity.ok(billService.updatePaymentStatus(billId, status, extra));
    }

    @PatchMapping("/{billId}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Bill> updatePaymentStatus(@PathVariable Long billId,
                                                     @RequestBody Map<String, Object> body) {
        String status = (String) body.get("paymentStatus");
        Double extra = body.get("additionalCharges") != null ?
                ((Number) body.get("additionalCharges")).doubleValue() : null;
        return ResponseEntity.ok(billService.updatePaymentStatus(billId, status, extra));
    }

    @PatchMapping("/{billId}/pay")
    public ResponseEntity<Bill> payBill(@PathVariable Long billId) {
        return ResponseEntity.ok(billService.updatePaymentStatus(billId, "PAID", null));
    }
}
