import { useTranslations } from 'next-intl';
import { SelectField } from '@/ui/SelectField';
import type { StaffPosition } from '../staff-actions';

const roles = ['operator', 'clinicAdministrator', 'platformAdministrator'] as const;

interface PositionFieldsProps {
  position: StaffPosition;
  clinics: { id: string; name: string }[];
  onChange: (position: StaffPosition) => void;
}

/** Only for platform administrators: clinic administrators always add operators to their own clinic. */
export function PositionFields({ position, clinics, onChange }: PositionFieldsProps) {
  const translate = useTranslations('admin.staff');

  return (
    <div className="grid gap-3 lg:grid-cols-2">
      <SelectField
        label={translate('role')}
        value={position.role}
        options={roles.map((role) => ({ value: role, label: translate(`roles.${role}`) }))}
        onChange={(role) =>
          onChange({
            role,
            clinicId: role === 'platformAdministrator' ? null : (position.clinicId ?? clinics[0]?.id ?? null),
          })
        }
      />
      {position.clinicId !== null && (
        <SelectField
          label={translate('clinic')}
          value={position.clinicId}
          options={clinics.map(({ id, name }) => ({ value: id, label: name }))}
          onChange={(clinicId) => onChange({ ...position, clinicId })}
        />
      )}
    </div>
  );
}
