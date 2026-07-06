'use client'

import { useRouter } from 'next/navigation'
import { useForm, Controller } from 'react-hook-form'
import { useEffect, useState } from 'react'
import { DayPicker } from 'react-day-picker'
import 'react-day-picker/dist/style.css'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { format, parseISO, isAfter, isSameDay, startOfDay } from 'date-fns'
import { getClientSideURL } from '@/utilities/getURL'
import type { BookingLabels } from '@/app/(frontend)/[lang]/booking/page'

type BookingFormInputs = {
  name: string
  email: string
  selectedDates: string[]
  paymentMethod: string
}

type OnlineClass = {
  id: string
  date: string
  classTitle?: string
}

const defaultLabels: BookingLabels = {
  title: 'Book Your Class',
  price: 'Price per class €10',
  stepDate: '1. Choose class date(s)',
  stepTime: '2. Select class times',
  untitledClass: 'Untitled Class',
  name: 'Name',
  namePlaceholder: 'Your name',
  nameError: 'Name must be at least 2 characters',
  email: 'Email',
  emailError: 'Invalid email format',
  paymentMethod: 'Payment Method',
  selectPayment: 'Select payment',
  creditCard: 'Credit Card / iDeal',
  paypal: 'PayPal',
  selectClassError: 'Please select at least one class.',
  bookNow: 'Book Now',
}

export const BookingForm = ({ locale = 'en', labels = defaultLabels }: { locale?: string; labels?: BookingLabels }) => {
  const { handleSubmit, control, register, setValue, watch, formState: { errors } } = useForm<BookingFormInputs>()

  const [classes, setClasses] = useState<OnlineClass[]>([])
  const [selectedDays, setSelectedDays] = useState<Date[]>([])
  const [submitError, setSubmitError] = useState<string | null>(null)
  const router = useRouter()

  useEffect(() => {
    const fetchClasses = async () => {
      const res = await fetch(`/api/online-classes?locale=${locale}&limit=0`)
      const data = await res.json()
      // Filter out past classes (keep only today or future)
      const today = startOfDay(new Date())
      const upcomingClasses = (data.docs || []).filter((cls: OnlineClass)=> {
      const classDate = startOfDay(parseISO(cls.date))
      return isSameDay(classDate, today) || isAfter(classDate, today)
    })
      setClasses(upcomingClasses || [])
    }

    fetchClasses()
  }, [locale])


  const onSubmit = async (data: BookingFormInputs) => {

    try {
      const res = await fetch(`${getClientSideURL()}/api/bookings`, {
        method: 'POST',
        body: JSON.stringify(data),
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!res.ok) {
        const errorData = await res.json()
        throw new Error(errorData?.message || 'Something went wrong.')
      }
  
      // success
      console.log('Booking submitted successfully');
      router.push('/thank-you');
  
    } catch (error) {
      let message = 'Booking failed. Please try again.'
      if (error instanceof Error) {
        message = error.message
      }
      setSubmitError(message)
    }
  }  
  
  // classes per selected day
  const classOptionsForSelectedDays = selectedDays.flatMap((day) =>
    classes.filter((cls) =>
      isSameDay(parseISO(cls.date), day)
    )
  )

  const selectedClassIds = watch('selectedDates') || []

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 mb-6">
        {/* Date Picker & Class Options */}
        <div className="flex flex-col gap-6">
          {/* Date Picker Section */}
          <div>
            <h2 className="text-lg font-semibold mb-2">{labels.stepDate}</h2>
            <div className="booking-theme">
              <DayPicker
                mode="multiple"
                selected={selectedDays}
                onSelect={(days) => {
                  if (!days) return
                  const newSelected = Array.isArray(days) ? days : [days]
                  setSelectedDays(newSelected)

                  const validClassIds = classes
                    .filter(cls =>
                      newSelected.some(day =>
                        isSameDay(parseISO(cls.date), day)
                      )
                    )
                    .map(c => c.id)

                  const filteredSelected = selectedClassIds.filter(id =>
                    validClassIds.includes(id)
                  )
                  setValue('selectedDates', filteredSelected)
                }}
                disabled={(date) =>
                  !classes.some(cls => isSameDay(parseISO(cls.date), date))
                }
              />
            </div>
          </div>

          {/* Class Time Options */}
          {selectedDays.length > 0 && (
            <div className="space-y-4 border-t border-border pt-4">
              <h2 className="text-lg font-semibold mb-2">{labels.stepTime}</h2>
              {selectedDays
                .slice()
                .sort((a, b) => a.getTime() - b.getTime())
                .map((day) => {
                  const dayClasses = classes.filter(cls =>
                    isSameDay(parseISO(cls.date), day)
                  )
                  if (dayClasses.length === 0) return null
                  return (
                    <div key={day.toISOString()} className="selected-date">
                      <h3 className="font-medium">{format(day, 'PPPP')}:</h3>
                      <ul className="space-y-1 ml-4">
                        {dayClasses
                          .sort(
                            (a, b) =>
                              parseISO(a.date).getTime() -
                              parseISO(b.date).getTime()
                          )
                          .map((cls) => (
                            <li key={cls.id}>
                              <label className="flex items-center gap-2">
                                <input
                                  type="checkbox"
                                  value={cls.id}
                                  checked={selectedClassIds.includes(cls.id)}
                                  onChange={(e) => {
                                    const newIds = e.target.checked
                                      ? [...selectedClassIds, cls.id]
                                      : selectedClassIds.filter((id) => id !== cls.id)
                                    setValue('selectedDates', newIds, {
                                      shouldValidate: true,
                                    })
                                  }}
                                />
                                {format(parseISO(cls.date), 'HH:mm')} —{' '}
                                {cls.classTitle?.trim() || (
                                  <span className="italic text-gray-500">
                                    {labels.untitledClass}
                                  </span>
                                )}
                              </label>
                            </li>
                          ))}
                      </ul>
                    </div>
                  )
                })}

              {/* Validation error */}
              <input
                type="hidden"
                {...register('selectedDates', {
                  validate: value =>
                    (value && value.length > 0) ||
                    labels.selectClassError,
                })}
              />
              {errors.selectedDates && (
                <p className="text-red-500 text-sm">
                  {errors.selectedDates.message}
                </p>
              )}
            </div>
          )}
        </div>

        {/* The rest of your form fields below remain unchanged */}
        <div>
          <label>{labels.name}</label>
          <Input {...register('name', { required: true, minLength: { value: 2, message: labels.nameError }})} placeholder={labels.namePlaceholder} />
        </div>

        <div>
          <label>{labels.email}</label>
          <Input {...register('email', { required: true, pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: labels.emailError }})} type="email" />
        </div>

        <div>
          <label>{labels.paymentMethod}</label>
          <Controller
            control={control}
            name="paymentMethod"
            rules={{ required: true }}
            render={({ field }) => (
              <select
                {...field}
                className="w-full border rounded p-2 bg-background text-foreground border-border
                focus:outline-none focus:ring-2 focus:ring-asukamethod-hover"
              >
                <option value="">{labels.selectPayment}</option>
                <option value="stripe">{labels.creditCard}</option>
                <option value="paypal">{labels.paypal}</option>
              </select>
            )}
          />
        </div>
        {submitError && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded">
            {submitError}
          </div>
        )}
        <Button
          type="submit"
          className="bg-asukamethod text-asukamethod-foreground hover:bg-asukamethod-hover"
        >
          {labels.bookNow}
        </Button>
      </form>
    </div>
  )
}
