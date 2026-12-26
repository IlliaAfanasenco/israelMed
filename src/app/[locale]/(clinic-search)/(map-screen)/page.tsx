import { getPublishedClinics } from '@/core/clinics/clinic-repository';
import { ClinicSearch } from '@/products/clinic-search/ClinicSearch';

export default async function FindClinicsPage() {
  return (
    <main className="flex min-h-0 flex-1 flex-col">
      <ClinicSearch clinics={await getPublishedClinics()} loadedAt={new Date()} />
    </main>
  );
}
