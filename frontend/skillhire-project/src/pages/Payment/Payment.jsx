import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Payment.css';

export default function Payment({ user, onLogout }) {
  const navigate = useNavigate();
  const [paymentMethod, setPaymentMethod] = useState('credit_card');
  const [formData, setFormData] = useState({
    cardholderName: '',
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    email: user?.email || '',
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const formatCardNumber = (value) => {
    return value.replace(/\s/g, '').replace(/(\d{4})/g, '$1 ').trim();
  };

  const formatExpiryDate = (value) => {
    return value.replace(/\D/g, '').replace(/(\d{2})(\d{2})/, '$1/$2').slice(0, 5);
  };

  const handlePayment = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    // Validation
    if (!formData.cardholderName.trim()) {
      setMessage('Please enter cardholder name');
      setLoading(false);
      return;
    }

    if (!/^\d{13,19}$/.test(formData.cardNumber.replace(/\s/g, ''))) {
      setMessage('Please enter a valid card number');
      setLoading(false);
      return;
    }

    if (!/^\d{2}\/\d{2}$/.test(formData.expiryDate)) {
      setMessage('Please enter a valid expiry date (MM/YY)');
      setLoading(false);
      return;
    }

    if (!/^\d{3,4}$/.test(formData.cvv)) {
      setMessage('Please enter a valid CVV');
      setLoading(false);
      return;
    }

    try {
      // Simulate payment processing
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      setPaymentSuccess(true);
      setMessage('Payment successful! Your Premium subscription is now active.');
      
      // Redirect back to mock interview with payment success
      setTimeout(() => {
        navigate('/student/mock-interview', {
          state: {
            paymentSuccess: true,
            subscriptionMode: "premium"
          }
        });
      }, 2000);
    } catch (error) {
      setMessage('Payment failed. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="payment-page">
      <div className="payment-container">
        <div className="payment-header">
          <button className="back-btn" onClick={() => navigate('/student/mock-interview')}>
            ← Back
          </button>
          <h1>Premium Subscription Payment</h1>
        </div>

        {paymentSuccess ? (
          <div className="payment-success">
            <div className="success-icon">✓</div>
            <h2>Payment Successful!</h2>
            <p>Your Premium subscription has been activated.</p>
            <p className="redirect-text">Redirecting to dashboard...</p>
          </div>
        ) : (
          <div className="payment-content">
            <div className="payment-summary">
              <div className="summary-card">
                <h3>Premium Mode Subscription</h3>
                <div className="summary-details">
                  <div className="detail-row">
                    <span>Subscription Type:</span>
                    <strong>Monthly Plan</strong>
                  </div>
                  <div className="detail-row">
                    <span>Duration:</span>
                    <strong>1 Month</strong>
                  </div>
                  <div className="detail-row">
                    <span>Features:</span>
                    <strong>All Premium Features</strong>
                  </div>
                  <div className="detail-row price-row">
                    <span>Total Amount:</span>
                    <strong className="amount">$9.99</strong>
                  </div>
                </div>
              </div>

              <div className="features-list">
                <h4>Premium Features Included:</h4>
                <ul>
                  <li>✓ Voice Assistant</li>
                  <li>✓ Video Recording</li>
                  <li>✓ AI Proctoring</li>
                  <li>✓ Advanced Analytics</li>
                  <li>✓ Full Transcript</li>
                  <li>✓ Detailed Feedback</li>
                  <li>✓ Priority Support</li>
                </ul>
              </div>
            </div>

            <div className="payment-form-container">
              <div className="payment-methods">
                <label className={`method-option ${paymentMethod === 'credit_card' ? 'active' : ''}`}>
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="credit_card"
                    checked={paymentMethod === 'credit_card'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  />
                  <span>Credit/Debit Card</span>
                </label>
                <label className={`method-option ${paymentMethod === 'paypal' ? 'active' : ''}`}>
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="paypal"
                    checked={paymentMethod === 'paypal'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  />
                  <span>PayPal</span>
                </label>
              </div>

              {paymentMethod === 'credit_card' && (
                <form onSubmit={handlePayment} className="payment-form">
                  <div className="form-group">
                    <label>Email Address</label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      disabled
                      className="form-input"
                    />
                  </div>

                  <div className="form-group">
                    <label>Cardholder Name</label>
                    <input
                      type="text"
                      name="cardholderName"
                      value={formData.cardholderName}
                      onChange={handleInputChange}
                      placeholder="John Doe"
                      className="form-input"
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Card Number</label>
                    <input
                      type="text"
                      name="cardNumber"
                      value={formatCardNumber(formData.cardNumber)}
                      onChange={(e) => setFormData(prev => ({
                        ...prev,
                        cardNumber: e.target.value.replace(/\s/g, '')
                      }))}
                      placeholder="1234 5678 9012 3456"
                      className="form-input"
                      maxLength="19"
                      required
                    />
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label>Expiry Date</label>
                      <input
                        type="text"
                        name="expiryDate"
                        value={formatExpiryDate(formData.expiryDate)}
                        onChange={(e) => setFormData(prev => ({
                          ...prev,
                          expiryDate: e.target.value
                        }))}
                        placeholder="MM/YY"
                        className="form-input"
                        maxLength="5"
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label>CVV</label>
                      <input
                        type="text"
                        name="cvv"
                        value={formData.cvv}
                        onChange={(e) => setFormData(prev => ({
                          ...prev,
                          cvv: e.target.value.replace(/\D/g, '')
                        }))}
                        placeholder="123"
                        className="form-input"
                        maxLength="4"
                        required
                      />
                    </div>
                  </div>

                  {message && (
                    <div className={`message ${paymentSuccess ? 'success' : 'error'}`}>
                      {message}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="pay-button"
                  >
                    {loading ? 'Processing...' : 'Pay $9.99'}
                  </button>

                  <p className="security-note">
                    🔒 Your payment information is secure and encrypted.
                  </p>
                </form>
              )}

              {paymentMethod === 'paypal' && (
                <div className="paypal-section">
                  <button className="paypal-button">
                    Pay with PayPal
                  </button>
                  <p className="payment-note">
                    You will be redirected to PayPal to complete your payment securely.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
