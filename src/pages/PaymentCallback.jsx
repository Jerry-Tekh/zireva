import { useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { apiPost } from '../lib/api';
import { messageFor } from '../lib/errors';
import { LoadingSkeleton } from '../components/LoadingSkeleton.jsx';

export default function PaymentCallback() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const reference = searchParams.get('reference') || searchParams.get('trxref');
  const verification = useQuery({
    queryKey: ['payment-verification', reference],
    queryFn: () => apiPost('/orders/verify-payment', { reference }),
    enabled: !!reference,
    refetchInterval: (query) => ['ongoing', 'pending', 'processing'].includes(query.state.data?.status) ? 2000 : false,
  });

  useEffect(() => {
    if (verification.data?.status === 'paid' && verification.data.orderId) {
      navigate(`/orders/${verification.data.orderId}`, { replace: true });
    }
  }, [verification.data, navigate]);

  if (verification.isLoading || verification.data?.status === 'ongoing' || verification.data?.status === 'pending' || verification.data?.status === 'processing') {
    return <div className="page order-state-page"><section className="panel order-state-card">
      <LoadingSkeleton label="Verifying your payment"><span aria-hidden="true" /><span aria-hidden="true" /><span aria-hidden="true" /></LoadingSkeleton>
      <span className="badge">Payment check</span>
      <h1>Checking your payment.</h1>
      <p className="muted">Please keep this page open while we confirm your transaction with Paystack.</p>
    </section></div>;
  }

  const notCompleted = verification.data && verification.data.status !== 'paid';
  return <div className="page order-state-page"><section className="panel order-state-card">
    <span className={`badge${notCompleted ? ' danger' : ''}`}>{reference ? (notCompleted ? 'Not completed' : 'Payment check') : 'Missing reference'}</span>
    <h1>{reference ? (notCompleted ? 'Payment was not completed.' : 'We could not verify this payment yet.') : 'Payment reference missing.'}</h1>
    <p className="muted">{verification.error ? messageFor(verification.error) : 'No tickets are issued until Paystack confirms payment. You can return to your tickets or try the event checkout again.'}</p>
    {verification.isError && <button className="primary" onClick={() => verification.refetch()}>Check payment again</button>}
    {notCompleted && verification.data?.authorizationUrl && <button className="primary" onClick={() => window.location.assign(verification.data.authorizationUrl)}>Continue checkout</button>}
    <Link className="btn ghost" to="/">Back to events</Link>
  </section></div>;
}
