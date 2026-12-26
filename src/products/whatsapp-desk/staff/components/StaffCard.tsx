'use client';

import { useFormatter, useTranslations } from 'next-intl';
import { useState, useTransition } from 'react';
import { Badge } from '@/ui/Badge';
import { Button } from '@/ui/Button';
import type { getManagedStaff } from '../../authentication/staff-repository';
import { changeStaffActivity, changeStaffPosition, resetStaffPassword, type StaffPosition } from '../staff-actions';
import { PositionFields } from './PositionFields';
import { TemporaryPasswordDialog } from './TemporaryPasswordDialog';

interface StaffCardProps {
  person: Awaited<ReturnType<typeof getManagedStaff>>[number];
  isTemporaryPasswordExpired: boolean;
  isCurrentPerson: boolean;
  /** Given only to platform administrators, who may change the role and the clinic. */
  clinics?: { id: string; name: string }[];
}

export function StaffCard({ person, isTemporaryPasswordExpired, isCurrentPerson, clinics }: StaffCardProps) {
  const translate = useTranslations('admin.staff');
  const format = useFormatter();
  const [position, setPosition] = useState<StaffPosition>({ role: person.role, clinicId: person.clinicId });
  const [error, setError] = useState<'lastPlatformAdministrator' | 'notFound' | 'invalidData' | null>(null);
  const [temporaryPassword, setTemporaryPassword] = useState<string | null>(null);
  const [isPending, startChanging] = useTransition();
  const isPositionChanged = position.role !== person.role || position.clinicId !== person.clinicId;

  function run(change: () => ReturnType<typeof changeStaffPosition>) {
    startChanging(async () => {
      const result = await change();
      setError(result === 'changed' ? null : result);
    });
  }

  function resetPassword() {
    if (!window.confirm(translate('resetQuestion', { name: person.name }))) return;
    startChanging(async () => {
      const password = await resetStaffPassword(person.id);
      setError(password ? null : 'notFound');
      setTemporaryPassword(password);
    });
  }

  return (
    <article className="flex flex-col gap-3 rounded-xl border border-line p-4">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <h3 className="font-bold">
          <bdi>{person.name}</bdi>
        </h3>
        <bdi dir="ltr" className="text-muted wrap-anywhere">
          {person.email}
        </bdi>
        <span className="flex flex-wrap gap-1.5 lg:ms-auto">
          {isCurrentPerson && <Badge tone="brand">{translate('you')}</Badge>}
          {person.temporaryPasswordExpiresAt && (
            <Badge tone="warning">
              {isTemporaryPasswordExpired
                ? translate('temporaryPasswordExpired')
                : translate('temporaryPasswordUntil', {
                    date: format.dateTime(person.temporaryPasswordExpiresAt, { dateStyle: 'medium' }),
                  })}
            </Badge>
          )}
          <Badge tone={person.isActive ? 'success' : 'neutral'}>
            {translate(person.isActive ? 'active' : 'inactive')}
          </Badge>
        </span>
      </div>
      <p className="text-muted">
        {translate(`roles.${person.role}`)}
        {person.clinicName && (
          <>
            {' · '}
            <bdi>{person.clinicName}</bdi>
          </>
        )}
      </p>
      {!isCurrentPerson && (
        <>
          {clinics && <PositionFields position={position} clinics={clinics} onChange={setPosition} />}
          <div className="flex flex-wrap items-center gap-2">
            {isPositionChanged && (
              <Button disabled={isPending} onClick={() => run(() => changeStaffPosition(person.id, position))}>
                {translate('savePosition')}
              </Button>
            )}
            <Button variant="outline" disabled={isPending} onClick={resetPassword}>
              {translate('resetPassword')}
            </Button>
            <Button
              variant={person.isActive ? 'danger' : 'soft'}
              disabled={isPending}
              onClick={() => run(() => changeStaffActivity(person.id, !person.isActive))}
            >
              {translate(person.isActive ? 'switchOff' : 'switchOn')}
            </Button>
            {error && (
              <span role="alert" className="text-danger">
                {translate(`errors.${error}`)}
              </span>
            )}
          </div>
        </>
      )}
      {temporaryPassword && (
        <TemporaryPasswordDialog password={temporaryPassword} onClose={() => setTemporaryPassword(null)} />
      )}
    </article>
  );
}
