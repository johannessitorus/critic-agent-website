import type { FieldErrors, UseFormRegister } from 'react-hook-form'
import { INSTALLATION_STATES } from '../../../shared/orders.ts'
import type { OrderFormValues } from '../../../shared/orders.ts'
import Input from '@/components/ui/Input'
import Textarea from '@/components/ui/Textarea'
import type { PricingPlanId } from '@/types/pricing'

type Props = {
  planId: PricingPlanId
  register: UseFormRegister<OrderFormValues>
  errors: FieldErrors<OrderFormValues>
}

const installationOptions = {
  unknown: 'Belum diketahui',
  installed: 'Sudah terpasang',
  not_installed: 'Belum terpasang',
}

export default function OrderRequirements({ planId, register, errors }: Props) {
  const requirements = errors.requirements
  const installation = planId === 'installation-support'

  return (
    <fieldset className="min-w-0 border-t border-line pt-4">
      <legend className="pr-3 font-display text-xl font-semibold">
        {installation ? 'Installation Requirements' : 'Project Requirements'}
      </legend>
      <p className="mb-4 text-sm text-secondary">
        {installation
          ? 'Kompatibilitas perangkat dikonfirmasi oleh tim. Isi informasi perangkat tanpa menyertakan password atau akses jarak jauh.'
          : 'Kirim controller dan spesifikasi lengkap melalui WhatsApp resmi setelah membuat pengajuan.'}
      </p>
      {installation ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Operating System"
            maxLength={100}
            required
            {...register('requirements.os')}
            error={requirements && 'os' in requirements ? requirements.os?.message : undefined}
          />
          <Input
            label="RAM"
            maxLength={60}
            required
            placeholder="16 GB"
            {...register('requirements.ram')}
            error={requirements && 'ram' in requirements ? requirements.ram?.message : undefined}
          />
          <Input label="GPU (optional)" maxLength={100} {...register('requirements.gpu')} />
          <Input label="GPU VRAM (optional)" maxLength={60} {...register('requirements.vram')} />
          {(['python', 'docker', 'ollama'] as const).map((field) => (
            <label
              key={field}
              className="flex min-w-0 flex-col gap-2 text-sm font-medium capitalize"
            >
              {field}
              <select
                {...register(`requirements.${field}`)}
                defaultValue="unknown"
                className="h-11 w-full rounded-md border border-line-strong bg-panel px-3"
              >
                {INSTALLATION_STATES.map((state) => (
                  <option key={state} value={state}>
                    {installationOptions[state]}
                  </option>
                ))}
              </select>
            </label>
          ))}
          <Textarea
            className="min-h-24"
            label="Additional Notes (optional)"
            maxLength={1000}
            {...register('requirements.notes')}
          />
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Project Name"
            required
            maxLength={120}
            {...register('requirements.projectName')}
            error={
              requirements && 'projectName' in requirements
                ? requirements.projectName?.message
                : undefined
            }
          />
          <Input
            label="Resource or Controller Names"
            required
            maxLength={300}
            {...register('requirements.resources')}
            error={
              requirements && 'resources' in requirements
                ? requirements.resources?.message
                : undefined
            }
          />
          <Input
            label="Laravel Version (optional)"
            maxLength={30}
            {...register('requirements.laravelVersion')}
          />
          <Input
            label="PHP Version (optional)"
            maxLength={30}
            {...register('requirements.phpVersion')}
          />
          <div className="sm:col-span-2">
            <Textarea
              label="Functional Requirements Summary"
              required
              maxLength={2000}
              {...register('requirements.specification')}
              error={
                requirements && 'specification' in requirements
                  ? requirements.specification?.message
                  : undefined
              }
            />
          </div>
          <div className="sm:col-span-2">
            <Textarea
              label="Additional Notes (optional)"
              maxLength={1000}
              {...register('requirements.notes')}
            />
          </div>
        </div>
      )}
    </fieldset>
  )
}
