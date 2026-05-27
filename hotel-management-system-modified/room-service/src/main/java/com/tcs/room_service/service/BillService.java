package com.tcs.room_service.service;

import com.tcs.room_service.entity.Bill;
import com.tcs.room_service.exception.ReservationNotFoundException;
import com.tcs.room_service.repository.BillRepository;
import com.tcs.room_service.repository.ReservationRepository;
import com.tcs.room_service.repository.RoomRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
public class BillService {
    private final BillRepository billRepository;
    private final ReservationRepository reservationRepository;
    private final RoomRepository roomRepository;

    public BillService(BillRepository billRepository,
                       ReservationRepository reservationRepository,
                       RoomRepository roomRepository) {
        this.billRepository = billRepository;
        this.reservationRepository = reservationRepository;
        this.roomRepository = roomRepository;
    }

    @Transactional
    public Bill createBill(Bill bill) {
        // If a bill already exists for this reservation, update and return it.
        Bill savedBill = billRepository.findByReservationId(bill.getReservationId())
                .map(existingBill -> {
                    existingBill.setTotalAmount(bill.getTotalAmount());
                    existingBill.setAdditionalCharges(bill.getAdditionalCharges());
                    existingBill.setPaymentStatus(bill.getPaymentStatus());
                    return billRepository.save(existingBill);
                })
                .orElseGet(() -> billRepository.save(bill));

        return savedBill;
    }

    public Bill getBillByReservation(Long reservationId) {
        return billRepository.findByReservationId(reservationId)
                .orElseThrow(() -> new ReservationNotFoundException("Bill not found for reservation: " + reservationId));
    }

    public Bill updatePaymentStatus(Long billId, String status, Double additionalCharges) {
        Bill bill = billRepository.findById(billId)
                .orElseThrow(() -> new ReservationNotFoundException("Bill not found: " + billId));
        
        reservationRepository.findById(bill.getReservationId()).ifPresent(res -> {
            if ("PENDING".equals(res.getStatus())) {
                throw new RuntimeException("Payment not allowed for PENDING reservations.");
            }
        });

        bill.setPaymentStatus(status);
        if (additionalCharges != null) {
            bill.setAdditionalCharges(additionalCharges);
            bill.setTotalAmount(bill.getTotalAmount() + additionalCharges);
        }
        return billRepository.save(bill);
    }

    public List<Bill> getAllBills() { return billRepository.findAll(); }

    public List<Bill> getBillsByUser(Long userId) {
        return billRepository.findByUserId(userId);
    }
}
