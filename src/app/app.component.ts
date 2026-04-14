import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

declare var Razorpay: any;

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './app.component.html'
})
export class AppComponent {

  mobileNumber: string = '';
  selectedPlan: any = null;
  isProcessing: boolean = false;

  plans = [
    { amount: 199, desc: "1GB/day • 28 days" },
    { amount: 299, desc: "1.5GB/day • 28 days" },
    { amount: 399, desc: "2GB/day • 28 days" },
    { amount: 499, desc: "2GB/day • 56 days" },
    { amount: 699, desc: "3GB/day • 84 days" }
  ];

  selectPlan(plan: any) {
    this.selectedPlan = plan;
  }

  async makePayment() {

    if (this.isProcessing) return;

    if (!this.mobileNumber || this.mobileNumber.length !== 10) {
      alert("Enter valid mobile number");
      return;
    }

    if (!this.selectedPlan) {
      alert("Select a plan");
      return;
    }

    this.isProcessing = true;

    try {
      const response = await fetch("https://localhost:7191/api/Payment/create-order", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          amount: this.selectedPlan.amount,
          receipt: "receipt_" + Date.now()
        })
      });

      const data = await response.json();

      const options = {
        key: "rzp_test_HcvTu5yjQMy6q7",
        amount: data.amount * 100,
        currency: "INR",
        name: "Recharge App",
        description: `Recharge for ${this.mobileNumber}`,
        order_id: data.orderId,

        handler: async (response: any) => {

          await fetch("https://localhost:7191/api/Payment/verify-payment", {
            method: "POST",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature
            })
          });

          alert("✅ Recharge Successful");

          this.mobileNumber = '';
          this.selectedPlan = null;
          this.isProcessing = false;
        },

        modal: {
          ondismiss: () => {
            this.isProcessing = false;
          }
        },

        prefill: {
          contact: this.mobileNumber
        },

        theme: {
          color: "#6C63FF"
        }
      };

      const rzp = new Razorpay(options);
      rzp.open();

    } catch (error) {
      console.error(error);
      alert("Something went wrong");
      this.isProcessing = false;
    }
  }
}