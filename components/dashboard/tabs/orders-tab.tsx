import React, { useState } from "react";
import { Order, UserData } from "../types";
import { OrderReview, getStoredReviews, fetchAllServerReviews, submitServerOrderReview } from "@/lib/reviews";
import { InvoiceModal } from "../modals/invoice-modal";

interface OrdersTabProps {
  orders: Order[];
  userData: UserData | null;
  loadingOrders: boolean;
  onOpenLiveTrack: (order: Order) => void;
  onCancelOrder?: (id: number | string) => void;
  onUpdateOrderStatus?: (orderId: number | string, status: string) => void;
  onEditOrder?: (order: Order) => void;
  onDeleteOrder?: (id: number | string) => void;
}

export type { OrderReview };

export const OrdersTab: React.FC<OrdersTabProps> = ({
  orders,
  userData,
  loadingOrders,
  onOpenLiveTrack,
  onCancelOrder,
  onUpdateOrderStatus,
  onEditOrder,
  onDeleteOrder,
}) => {
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [invoiceOrder, setInvoiceOrder] = useState<Order | null>(null);
  const [reviewingOrder, setReviewingOrder] = useState<Order | null>(null);
  const [reviews, setReviews] = useState<Record<string | number, OrderReview>>({});
  const [rating, setRating] = useState<number>(5);
  const [reviewComment, setReviewComment] = useState<string>("");
  const [reviewSubmitting, setReviewSubmitting] = useState<boolean>(false);
  const [reviewSuccessMsg, setReviewSuccessMsg] = useState<string | null>(null);

  const isCustomer = userData?.role === "Customer" || userData?.title === "Customer";
  const isAdmin = userData?.role === "Admin" || userData?.title === "Admin";
  const isSupplier = userData?.role === "Supplier" || userData?.title === "Supplier";
  const isDealer = userData?.role === "Dealer" || userData?.title === "Dealer";
  const isDeliveryman = userData?.role === "Deliveryman" || userData?.title === "Deliveryman" || (userData?.role || "").toLowerCase().includes("delivery");

  React.useEffect(() => {
    setReviews(getStoredReviews());
    fetchAllServerReviews().then((liveMap) => {
      setReviews(liveMap);
    });

    const handleReviewsUpdate = (e: any) => {
      if (e?.detail) {
        setReviews(e.detail);
      } else {
        fetchAllServerReviews().then((liveMap) => setReviews(liveMap));
      }
    };

    window.addEventListener("osdms_reviews_updated", handleReviewsUpdate);
    const pollReviews = setInterval(() => {
      fetchAllServerReviews().then((liveMap) => setReviews(liveMap));
    }, 4000);

    return () => {
      window.removeEventListener("osdms_reviews_updated", handleReviewsUpdate);
      clearInterval(pollReviews);
    };
  }, []);

  const handleOpenReviewModal = (order: Order) => {
    setReviewingOrder(order);
    const existing = reviews[order.id];
    if (existing) {
      setRating(existing.rating);
      setReviewComment(existing.comment);
    } else {
      setRating(5);
      setReviewComment("");
    }
    setReviewSuccessMsg(null);
  };

  const handleSaveReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewingOrder) return;

    setReviewSubmitting(true);
    const newReview: OrderReview = {
      orderId: reviewingOrder.id,
      productId: reviewingOrder.product?.id,
      productName: reviewingOrder.product?.name || "Petroleum Fuel",
      rating,
      comment: reviewComment.trim(),
      createdAt: new Date().toISOString(),
      reviewerName: userData?.userName || userData?.name || userData?.email || "Verified Buyer",
      reviewerRole: userData?.role || userData?.title || "Verified Customer",
      deliveryAddress: reviewingOrder.deliveryAddress || reviewingOrder.address || "Destination Depot",
    };

    const updated = await submitServerOrderReview(newReview);
    setReviews(updated);

    setReviewSubmitting(false);
    setReviewSuccessMsg("Your delivery feedback and rating have been recorded");
    setTimeout(() => {
      setReviewingOrder(null);
      setReviewSuccessMsg(null);
    }, 1500);
  };

  return (
    <div className="w-full text-left">
      <h1 className="text-2xl font-extrabold text-dark-slate mb-2">
        {isCustomer
          ? "My Order History & Live Tracking"
          : isDeliveryman
            ? "Nearby Delivery Dispatch & Transit Radar"
            : isAdmin
              ? "Global Order Control & Deletion"
              : "Fulfill Customer & Dealer Orders"}
      </h1>
      <p className="text-sm text-secondary-gray mb-6">
        {isCustomer
          ? "View past orders, delivery channel selections, payment invoices, and real-time status updates."
          : isDeliveryman
            ? "View and accept nearby order dispatch requests based on your location. Complete deliveries once fuel transit is finished."
            : isAdmin
              ? "Admins can delete orders, but cannot update any order details or status."
              : "Confirm or reject retail/wholesale orders, schedule deliveries, and dispatch email updates to buyers."}
      </p>

      {loadingOrders ? (
        <div className="flex flex-col justify-center items-center py-16">
          <span className="loading loading-spinner loading-lg text-[#0F2747] mb-3"></span>
          <p className="text-sm text-secondary-gray">Loading orders history...</p>
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-white p-8 rounded-lg border border-[#E2E8F0] text-center shadow-sm">
          <p className="text-secondary-gray mb-4">No order logs found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {orders.map((item) => {
            const normalizeStatus = (value?: string) =>
              String(value ?? "")
                .trim()
                .toLowerCase()
                .replace(/[-_]/g, " ")
                .replace(/\s+/g, " ");

            const status = normalizeStatus(item.status);
            const isDelivered =
              status === "delivered" ||
              status === "completed" ||
              status === "complete" ||
              status === "received" ||
              status === "delivery complete" ||
              status === "successful";
            const isCancelled = status === "cancelled" || status === "canceled";
            const isRejected = status === "rejected";
            const isPending = !item.status || status === "pending";
            const isConfirmed = status === "confirmed";
            const isProcessing = status === "processing";
            const isOutForDelivery = status === "out for delivery";
            const isScheduled = status === "scheduled" || status === "in transit" || status === "in-transit";
            const canSelectStatus = isConfirmed || isProcessing || isScheduled || isOutForDelivery;
            const existingReview = reviews[item.id];
            const distanceKm = (item as any).distanceKm;
            const transitMinutes = (item as any).estimatedTransitMinutes;

            return (
              <div
                key={item.id}
                className="bg-white p-5 rounded-xl border border-[#E2E8F0] shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4 hover:shadow-md transition-shadow"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-base font-bold text-dark-slate">
                      Order #{item.id}
                    </h3>
                    <span
                      className={`text-xs px-2.5 py-0.5 rounded font-medium ${isConfirmed
                        ? "bg-green-100 text-success-green border border-green-200"
                        : isRejected
                          ? "bg-red-100 text-error-red border border-red-200"
                          : isDelivered
                            ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                            : isOutForDelivery
                              ? "bg-amber-100 text-amber-800 border border-amber-200"
                              : isScheduled
                                ? "bg-teal-100 text-teal-800 border border-teal-200"
                                : "bg-blue-50 text-primary border border-blue-100"
                        }`}
                    >
                      {item.status ? item.status : "Pending"}
                    </span>
                    {distanceKm !== undefined && (
                      <span className="flex items-center gap-1 font-mono tabular-nums text-[11px] font-medium text-sky-700 bg-sky-50 px-2.5 py-0.5 rounded border border-sky-200">
                        <span>{distanceKm} km away</span>
                        {transitMinutes && <span className="text-slate-500">({transitMinutes} mins)</span>}
                      </span>
                    )}
                    {isDelivered && existingReview && (
                      <span className="flex items-center gap-1 font-mono tabular-nums text-[11px] font-medium text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                        <span>{existingReview.rating}.0/5.0</span>
                        <span className="text-slate-500">Reviewed</span>
                      </span>
                    )}
                  </div>

                  <p className="text-sm text-dark-slate">
                    Product: <span className="font-medium text-primary">{item.product?.name || "Petroleum Fuel"}</span> (Qty: <span className="font-mono tabular-nums">{item.quantity}</span>)
                  </p>

                  {!isCustomer && item.customerName && (
                    <p className="text-xs text-secondary-gray">
                      Customer: <strong className="text-dark-slate font-medium">{item.customerName}</strong> ({item.customerEmail || "Buyer"})
                    </p>
                  )}

                  <p className="text-xs text-secondary-gray">
                    Destination: <span className="text-dark-slate">{item.deliveryAddress || item.address || "Local Hub"}</span>
                  </p>

                  {isDelivered && existingReview?.comment && (
                    <p className="text-xs text-slate-600 bg-slate-50 p-2 rounded-lg border border-slate-200 mt-1">
                      &ldquo;{existingReview.comment}&rdquo;
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 w-full md:w-auto pt-3 md:pt-0 border-t md:border-t-0 border-[#E2E8F0] justify-start md:justify-end flex-wrap">
                  <button
                    type="button"
                    onClick={() => setSelectedOrder(item)}
                    className="bg-[#F5F7FA] text-[#111827] border border-[#E2E8F0] text-xs font-medium px-3.5 py-2 rounded-lg hover:bg-[#ECEFF4] transition-colors cursor-pointer"
                  >
                    Order Details
                  </button>

                  {isDelivered && (
                    <button
                      type="button"
                      onClick={() => setInvoiceOrder(item)}
                      className="bg-[#0F2747] text-white hover:bg-[#163860] font-bold text-xs px-3.5 py-2 rounded-lg shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      <span>Invoice / BOL</span>
                    </button>
                  )}

                  {!isAdmin && isDelivered && (
                    <button
                      type="button"
                      onClick={() => handleOpenReviewModal(item)}
                      className="bg-[#F59E0B] hover:bg-[#D97706] text-[#1E293B] font-bold text-xs px-3.5 py-2 rounded-lg shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                      </svg>
                      <span>{existingReview ? "Edit Review" : "Write Review"}</span>
                    </button>
                  )}

                  {isAdmin ? (
                    <div className="flex gap-2">
                      {!isDelivered && onDeleteOrder && (
                        <button
                          onClick={() => onDeleteOrder(item.id)}
                          className="bg-error-red text-white text-xs font-semibold px-3 py-2 rounded-lg hover:bg-error-red/90 transition-colors cursor-pointer"
                        >
                          Delete Order (DELETE)
                        </button>
                      )}
                    </div>
                  ) : isDeliveryman ? (
                    <div className="flex flex-wrap items-center gap-2">
                      {isDelivered ? (
                        <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-3.5 py-2 rounded-lg border border-emerald-300 flex items-center gap-1.5">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-emerald-600" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                          </svg>
                          <span>Delivered (e-POD Verified)</span>
                        </span>
                      ) : isOutForDelivery ? (
                        <button
                          onClick={() => {
                            const otpInput = window.prompt("Enter 4-Digit Customer Delivery PIN (or leave blank to bypass):", "1234");
                            if (otpInput !== null && onUpdateOrderStatus) {
                              onUpdateOrderStatus(item.id, "delivered");
                            }
                          }}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2 rounded-xl shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                          </svg>
                          <span>Complete Delivery (e-POD)</span>
                        </button>
                      ) : (
                        onUpdateOrderStatus && (
                          <button
                            onClick={() => onUpdateOrderStatus(item.id, "out for delivery")}
                            className="bg-[#0F2747] hover:bg-[#1E3A8A] text-white text-xs font-bold px-4 py-2 rounded-xl shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                            </svg>
                            <span>Accept Dispatch</span>
                          </button>
                        )
                      )}
                    </div>
                  ) : isCustomer ? (
                    <>
                      {isDelivered ? (
                        <div className="flex items-center gap-1.5 bg-emerald-50 border border-emerald-300 text-emerald-700 px-3 py-2 rounded-lg text-xs font-bold shadow-xs">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-emerald-600" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                          </svg>
                          <span>Delivered</span>
                        </div>
                      ) : isCancelled || isRejected ? (
                        <span className="bg-red-50 text-red-700 text-xs font-bold px-3 py-2 rounded border border-red-200">
                          {isRejected ? "Order Rejected" : "Order Cancelled"}
                        </span>
                      ) : (
                        <>
                          {!isPending && (
                            <button
                              onClick={() => onOpenLiveTrack(item)}
                              className="bg-primary text-white text-xs font-semibold px-4 py-2 rounded-xl hover:bg-primary/90 transition-colors cursor-pointer"
                            >
                              Track Delivery
                            </button>
                          )}
                          {onCancelOrder && (
                            <button
                              onClick={() => onCancelOrder(item.id)}
                              className="bg-error-red text-white text-xs font-semibold px-4 py-2 rounded-xl hover:bg-error-red/90 transition-colors cursor-pointer"
                            >
                              Cancel Order
                            </button>
                          )}
                        </>
                      )}
                    </>
                  ) : (
                    <div className="flex flex-wrap items-center gap-2">
                      {isDelivered ? (
                        <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-3.5 py-2 rounded-lg border border-emerald-300 flex items-center gap-1.5">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-emerald-600" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                          </svg>
                          <span>Delivered</span>
                        </span>
                      ) : isRejected ? (
                        <span className="bg-red-100 text-red-700 text-xs font-bold px-3 py-2 rounded-lg border border-red-300">
                          Rejected
                        </span>
                      ) : canSelectStatus ? (
                        <select
                          value={status || "confirmed"}
                          onChange={(event) => onUpdateOrderStatus?.(item.id, event.target.value)}
                          className="select select-bordered select-sm text-xs font-semibold border-slate-300 rounded-lg"
                          aria-label={`Update status for order ${item.id}`}
                        >
                          <option value="pending">Pending</option>
                          <option value="confirmed">Confirmed</option>
                          <option value="processing">Processing</option>
                          <option value="cancelled">Cancelled</option>
                          <option value="rejected">Rejected</option>
                        </select>
                      ) : (
                        onUpdateOrderStatus && (
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              onClick={() => onUpdateOrderStatus(item.id, "confirmed")}
                              className="bg-green-600 text-white text-xs font-semibold px-3 py-2 rounded-lg hover:bg-green-700 transition-colors cursor-pointer"
                            >
                              Confirm (PUT)
                            </button>
                            <button
                              onClick={() => onUpdateOrderStatus(item.id, "rejected")}
                              className="bg-red-600 text-white text-xs font-semibold px-3 py-2 rounded-lg hover:bg-red-700 transition-colors cursor-pointer"
                            >
                              Reject (PUT)
                            </button>
                          </div>
                        )
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {reviewingOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 backdrop-blur-xs p-4" role="dialog" aria-modal="true" aria-labelledby="review-modal-title">
          <div className="flex w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl border border-slate-200 animate-fadeIn">
            <div className="flex items-center justify-between border-b border-slate-200 p-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-amber-600">Order Delivery Feedback</p>
                <h2 id="review-modal-title" className="text-lg font-black text-dark-slate">Review Order #{reviewingOrder.id}</h2>
              </div>
              <button
                type="button"
                onClick={() => setReviewingOrder(null)}
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-lg font-bold text-slate-600 hover:bg-slate-200 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveReview} className="p-5 sm:p-6 space-y-4 text-left">
              {reviewSuccessMsg && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
                  {reviewSuccessMsg}
                </div>
              )}

              <div className="rounded-xl bg-slate-50 p-3 border border-slate-200">
                <p className="text-xs font-bold text-dark-slate">{reviewingOrder.product?.name || "Petroleum Fuel"}</p>
                <p className="text-[11px] text-secondary-gray">Quantity: {reviewingOrder.quantity} units · Destination: {reviewingOrder.deliveryAddress || reviewingOrder.address || "Local Hub"}</p>
              </div>

              <div>
                <label className="block text-xs font-bold text-dark-slate mb-1.5">Rating (1 to 5 Stars)</label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className={`text-2xl transition-colors cursor-pointer ${star <= rating ? "text-amber-500" : "text-slate-300"}`}
                      aria-label={`${star} star rating`}
                    >
                      ★
                    </button>
                  ))}
                  <span className="text-xs font-bold text-slate-700 ml-2">
                    {rating === 5 ? "5/5 - Excellent Delivery" : rating === 4 ? "4/5 - Very Good" : rating === 3 ? "3/5 - Satisfactory" : rating === 2 ? "2/5 - Needs Improvement" : "1/5 - Poor Delivery"}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-dark-slate mb-1.5">Delivery & Fuel Quality Feedback</label>
                <textarea
                  rows={4}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share your experience with tanker arrival, quantity accuracy, or supplier service..."
                  required
                  className="textarea textarea-bordered w-full text-xs text-dark-slate bg-white rounded-xl border-slate-300 focus:border-[#0F2747]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setReviewingOrder(null)}
                  className="btn btn-ghost btn-sm text-xs rounded-xl font-bold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={reviewSubmitting}
                  className="btn bg-[#F59E0B] hover:bg-[#D97706] text-[#1E293B] btn-sm text-xs font-bold rounded-xl border-none shadow-xs"
                >
                  {reviewSubmitting ? "Submitting..." : "Submit Review"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-3 sm:p-5" role="dialog" aria-modal="true" aria-labelledby="order-details-title">
          <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white border border-[#E2E8F0]">
            <div className="overflow-y-auto p-4 sm:p-6">
              <div className="flex items-start justify-between gap-4 border-b border-[#E2E8F0] pb-4">
                <div>
                  <p className="text-xs font-medium text-[#6B7487]">Order details</p>
                  <h2 id="order-details-title" className="text-xl font-medium text-[#111827]">Order #{selectedOrder.id}</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F5F7FA] text-sm font-medium text-[#4B5565] hover:bg-[#E2E8F0] cursor-pointer"
                  aria-label="Close order details"
                >
                  ✕
                </button>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 sm:col-span-2">
                  <p className="text-[11px] font-bold uppercase text-secondary-gray">Product</p>
                  <p className="mt-1 font-bold text-dark-slate">{selectedOrder.product?.name || "Petroleum Fuel"}</p>
                  <p className="text-xs text-secondary-gray">Product ID: {selectedOrder.product?.id || "Not available"}</p>
                </div>
                <div className="rounded-xl border border-slate-200 p-3">
                  <p className="text-[11px] font-bold uppercase text-secondary-gray">Quantity</p>
                  <p className="mt-1 font-bold text-dark-slate">{selectedOrder.quantity} units</p>
                </div>
                <div className="rounded-xl border border-slate-200 p-3">
                  <p className="text-[11px] font-bold uppercase text-secondary-gray">Total Amount</p>
                  <p className="mt-1 font-bold text-dark-slate">{selectedOrder.totalAmount !== undefined ? `$${Number(selectedOrder.totalAmount).toFixed(2)}` : "Not available"}</p>
                </div>
                <div className="rounded-xl border border-slate-200 p-3">
                  <p className="text-[11px] font-bold uppercase text-secondary-gray">Status</p>
                  <p className="mt-1 font-bold capitalize text-dark-slate">{selectedOrder.status || "Pending"}</p>
                </div>
                <div className="rounded-xl border border-slate-200 p-3">
                  <p className="text-[11px] font-bold uppercase text-secondary-gray">Delivery Date</p>
                  <p className="mt-1 break-words font-bold text-dark-slate">{selectedOrder.deliveryDate ? new Date(selectedOrder.deliveryDate).toLocaleString() : "Not scheduled"}</p>
                </div>
                <div className="rounded-xl border border-slate-200 p-3 sm:col-span-2">
                  <p className="text-[11px] font-bold uppercase text-secondary-gray">Delivery Address</p>
                  <p className="mt-1 break-words font-bold text-dark-slate">{selectedOrder.deliveryAddress || selectedOrder.address || "Not provided"}</p>
                </div>
                <div className="rounded-xl border border-slate-200 p-3">
                  <p className="text-[11px] font-bold uppercase text-secondary-gray">Source</p>
                  <p className="mt-1 font-bold text-dark-slate">
                    {selectedOrder.dealer ? `Dealer: ${selectedOrder.dealer.userName || selectedOrder.dealer.name || selectedOrder.dealer.username || selectedOrder.dealer.id}` : selectedOrder.supplier ? `Supplier: ${selectedOrder.supplier.userName || selectedOrder.supplier.name || selectedOrder.supplier.username || selectedOrder.supplier.id}` : "Not available"}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 p-3">
                  <p className="text-[11px] font-bold uppercase text-secondary-gray">Order Date</p>
                  <p className="mt-1 break-words font-bold text-dark-slate">{selectedOrder.createdAt ? new Date(selectedOrder.createdAt).toLocaleString() : "Not available"}</p>
                </div>
                {selectedOrder.payment && (
                  <div className="rounded-xl border border-slate-200 p-3 sm:col-span-2">
                    <p className="text-[11px] font-bold uppercase text-secondary-gray">Payment</p>
                    <p className="mt-1 font-bold text-dark-slate">{selectedOrder.payment.cardType || "Payment method unavailable"} · {selectedOrder.payment.status || "Status unavailable"}</p>
                    {selectedOrder.payment.paymentReference && <p className="text-xs text-secondary-gray">Reference: {String(selectedOrder.payment.paymentReference).slice(-12)}</p>}
                  </div>
                )}

                {reviews[selectedOrder.id] && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 sm:col-span-2">
                    <div className="flex items-center justify-between">
                      <p className="text-[11px] font-bold uppercase text-amber-800">Customer Delivery Review</p>
                      <span className="text-xs font-bold text-amber-700">★ {reviews[selectedOrder.id].rating}/5</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-800 italic">"{reviews[selectedOrder.id].comment}"</p>
                    <p className="mt-1 text-[10px] text-slate-500">— {reviews[selectedOrder.id].reviewerName} ({new Date(reviews[selectedOrder.id].createdAt).toLocaleDateString()})</p>
                  </div>
                )}
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-slate-200 pt-4 flex-wrap gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  {(() => {
                    const normSt = String(selectedOrder.status ?? "").trim().toLowerCase().replace(/[-_]/g, " ").replace(/\s+/g, " ");
                    const isOrdDelivered = normSt === "delivered" || normSt === "completed" || normSt === "complete" || normSt === "received" || normSt === "delivery complete" || normSt === "successful";
                    if (!isOrdDelivered) return null;
                    return (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            const ord = selectedOrder;
                            setInvoiceOrder(ord);
                          }}
                          className="bg-[#0F2747] hover:bg-[#163860] text-white font-bold text-xs px-3.5 py-2 rounded-lg shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                          <span>Print Petroleum Tax Invoice & BOL</span>
                        </button>

                        {!isAdmin && (
                          <button
                            type="button"
                            onClick={() => {
                              const ord = selectedOrder;
                              setSelectedOrder(null);
                              handleOpenReviewModal(ord);
                            }}
                            className="bg-[#F59E0B] hover:bg-[#D97706] text-[#1E293B] font-bold text-xs px-3.5 py-2 rounded-lg shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                            </svg>
                            <span>{reviews[selectedOrder.id] ? "Edit Delivery Review" : "Write Delivery Review"}</span>
                          </button>
                        )}
                      </>
                    );
                  })()}
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  className="rounded-lg bg-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-300"
                >
                  Close Details
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {invoiceOrder && (
        <InvoiceModal
          order={invoiceOrder}
          userData={userData}
          onClose={() => setInvoiceOrder(null)}
        />
      )}
    </div>
  );
};
