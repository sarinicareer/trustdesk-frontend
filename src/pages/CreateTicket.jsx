
import { useEffect, useState } from "react";
import { createTicket, getCustomerOrders } from "../api/tickets";
import "./CreateTicket.css";

function CreateTicket({ user, onTicketCreated, onClose }) {
  const [formData, setFormData] = useState({
    subject: "",
    body: "",
    channel: "web",
    order_id: "",
  });

  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const customerId = user?.customer_id || user?.id;

  useEffect(() => {
    const fetchOrders = async () => {
      if (!customerId) {
        setError("Customer information is unavailable. Please log in again.");
        setLoadingOrders(false);
        return;
      }

      try {
        setLoadingOrders(true);
        setError("");

        const response = await getCustomerOrders(customerId);

        setOrders(
          Array.isArray(response)
            ? response
            : response?.orders || []
        );
      } catch (err) {
        console.error("Failed to fetch customer orders:", err);
        setError(
          err.response?.data?.detail ||
            "Unable to load your orders. You can still submit a ticket without selecting an order."
        );
      } finally {
        setLoadingOrders(false);
      }
    };

    fetchOrders();
  }, [customerId]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!formData.subject.trim() || !formData.body.trim()) {
      setError("Please enter both a subject and description.");
      return;
    }

    if (!customerId) {
      setError("Customer information is missing. Please log in again.");
      return;
    }

    try {
      setSubmitting(true);

      const payload = {
        customer_id: customerId,
        subject: formData.subject.trim(),
        body: formData.body.trim(),
        channel: formData.channel,
        order_id: formData.order_id || null,
      };

      await createTicket(payload);

      setSuccess("Your ticket has been created successfully!");

      setFormData({
        subject: "",
        body: "",
        channel: "web",
        order_id: "",
      });

      if (onTicketCreated) {
        await onTicketCreated();
      }

      if (onClose) {
        onClose();
      }
    } catch (err) {
      console.error("Failed to create ticket:", err);

      setError(
        err.response?.data?.detail ||
          "Failed to create ticket. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="create-ticket-container">
      <div className="create-ticket-card">
        <div className="create-ticket-header">
          <div>
            <h2>Create a Support Ticket</h2>
            <p>
              Tell us about your issue. Our support team will help you.
            </p>
          </div>

          {onClose && (
            <button
              type="button"
              className="close-ticket-btn"
              onClick={onClose}
              aria-label="Close"
            >
              ×
            </button>
          )}
        </div>

        {error && <div className="ticket-error">{error}</div>}
        {success && <div className="ticket-success">{success}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="subject">Subject</label>
            <input
              id="subject"
              type="text"
              name="subject"
              placeholder="Briefly describe your issue"
              value={formData.subject}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="body">Description</label>
            <textarea
              id="body"
              name="body"
              placeholder="Explain your issue in detail..."
              value={formData.body}
              onChange={handleChange}
              rows={5}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="channel">Channel</label>
            <select
              id="channel"
              name="channel"
              value={formData.channel}
              onChange={handleChange}
            >
              <option value="web">Web</option>
              <option value="email">Email</option>
              <option value="chat">Chat</option>
              <option value="phone">Phone</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="order_id">
              Related Order <span className="optional-label">(Optional)</span>
            </label>

            <select
              id="order_id"
              name="order_id"
              value={formData.order_id}
              onChange={handleChange}
              disabled={loadingOrders || orders.length === 0}
            >
              <option value="">
                {loadingOrders
                  ? "Loading your orders..."
                  : orders.length === 0
                    ? "No orders available"
                    : "Select an order (optional)"}
              </option>

              {orders.map((order) => (
                <option key={order.order_id} value={order.order_id}>
                  {order.order_id} — {order.status}
                  {order.total != null
                    ? ` — ${order.currency || ""} ${order.total}`
                    : ""}
                </option>
              ))}
            </select>

            <small>
              Select the order related to your issue, if applicable.
            </small>
          </div>

          <div className="create-ticket-actions">
            {onClose && (
              <button
                type="button"
                className="cancel-ticket-btn"
                onClick={onClose}
                disabled={submitting}
              >
                Cancel
              </button>
            )}

            <button
              type="submit"
              className="submit-ticket-btn"
              disabled={submitting}
            >
              {submitting ? "Submitting..." : "Submit Ticket"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CreateTicket;
