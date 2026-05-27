package com.tcs.room_service.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "bills")
public class Bill {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "bill_id")
    private Long billId;

    @Column(name = "reservation_id", nullable = false)
    private Long reservationId;

    @Column(name = "total_amount", nullable = false)
    private Double totalAmount;

    @Column(name = "additional_charges")
    private Double additionalCharges = 0.0;

    @Column(name = "payment_status")
    private String paymentStatus = "PENDING";

    public Bill() {}

    public Bill(Long billId, Long reservationId, Double totalAmount, Double additionalCharges, String paymentStatus) {
        this.billId = billId;
        this.reservationId = reservationId;
        this.totalAmount = totalAmount;
        this.additionalCharges = additionalCharges != null ? additionalCharges : 0.0;
        this.paymentStatus = paymentStatus != null ? paymentStatus : "PENDING";
    }

    public static BillBuilder builder() { return new BillBuilder(); }

    public static class BillBuilder {
        private Long billId;
        private Long reservationId;
        private Double totalAmount;
        private Double additionalCharges = 0.0;
        private String paymentStatus = "PENDING";

        public BillBuilder billId(Long billId) { this.billId = billId; return this; }
        public BillBuilder reservationId(Long reservationId) { this.reservationId = reservationId; return this; }
        public BillBuilder totalAmount(Double totalAmount) { this.totalAmount = totalAmount; return this; }
        public BillBuilder additionalCharges(Double additionalCharges) { this.additionalCharges = additionalCharges; return this; }
        public BillBuilder paymentStatus(String paymentStatus) { this.paymentStatus = paymentStatus; return this; }
        public Bill build() { return new Bill(billId, reservationId, totalAmount, additionalCharges, paymentStatus); }
    }

    public Long getBillId() { return billId; }
    public void setBillId(Long billId) { this.billId = billId; }
    public Long getReservationId() { return reservationId; }
    public void setReservationId(Long reservationId) { this.reservationId = reservationId; }
    public Double getTotalAmount() { return totalAmount; }
    public void setTotalAmount(Double totalAmount) { this.totalAmount = totalAmount; }
    public Double getAdditionalCharges() { return additionalCharges; }
    public void setAdditionalCharges(Double additionalCharges) { this.additionalCharges = additionalCharges; }
    public String getPaymentStatus() { return paymentStatus; }
    public void setPaymentStatus(String paymentStatus) { this.paymentStatus = paymentStatus; }

    @Override
    public String toString() {
        return "Bill{billId=" + billId + ", reservationId=" + reservationId + ", totalAmount=" + totalAmount +
               ", additionalCharges=" + additionalCharges + ", paymentStatus='" + paymentStatus + "'}";
    }
}
