import { Link } from 'react-router-dom';
import { StatusBadge } from './StatusBadge';
import type { Equipment } from '../types';

interface EquipmentCardProps {
  equipment: Equipment;
}

export function EquipmentCard({ equipment }: EquipmentCardProps) {
  return (
    <div className="equipment-card">
      <div className="equipment-card-header">
        <h3>{equipment.name}</h3>
        <StatusBadge status={equipment.status} />
      </div>
      <div className="equipment-card-values">
        <span>{equipment.values.pressure.toFixed(1)} bar</span>
        <span>{equipment.values.temperature.toFixed(0)} °C</span>
        <span>{equipment.values.vibration.toFixed(1)} mm/s</span>
      </div>
      <Link to={`/equipment/${equipment.id}`} className="link-button">
        View details for {equipment.name}
      </Link>
    </div>
  );
}
