import type { BookingStatus } from '../api';

const LABELS: Record<BookingStatus, string> = {
  pending: 'En attente de paiement',
  confirmed: 'Confirmé',
  used: 'Utilisé',
  expired: 'Expiré',
  cancelled: 'Annulé',
};

const StatusBadge: React.FC<{ status: BookingStatus }> = ({ status }) => (
  <span className={`badge badge-${status}`}>{LABELS[status]}</span>
);

export default StatusBadge;
