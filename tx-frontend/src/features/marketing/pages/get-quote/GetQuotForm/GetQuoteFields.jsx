import Field from "./Field.jsx";
import { COURSES, YEARS, MODES } from "./getQuoteConfig.js";

export default function GetQuoteFields({ form, errors, update, today }) {
  return (
    <div className="gq-row">
      <Field
        name="full_name"
        value={form.full_name}
        error={errors.full_name}
        onChange={(event) =>
          update("full_name", event.target.value)
        }
        autoComplete="name"
        placeholder="Your full name"
      />

      <Field
        name="mobile_number"
        value={form.mobile_number}
        error={errors.mobile_number}
        onChange={(event) =>
          update(
            "mobile_number",
            event.target.value
              .replace(/\D/g, "")
              .slice(0, 10)
          )
        }
        type="tel"
        inputMode="numeric"
        autoComplete="tel"
        placeholder="10-digit mobile number"
      />

      <Field
        name="email"
        value={form.email}
        error={errors.email}
        onChange={(event) =>
          update("email", event.target.value)
        }
        type="email"
        autoComplete="email"
        placeholder="you@example.com"
      />

      <Field
        name="college_name"
        value={form.college_name}
        error={errors.college_name}
        onChange={(event) =>
          update("college_name", event.target.value)
        }
        autoComplete="organization"
        placeholder="Your college"
      />

      <Field
        name="graduation_year"
        error={errors.graduation_year}
      >
        <select
          id="graduation_year"
          name="graduation_year"
          value={form.graduation_year}
          onChange={(event) =>
            update(
              "graduation_year",
              event.target.value
            )
          }
          aria-invalid={Boolean(errors.graduation_year)}
        >
          <option value="">Select year</option>

          {YEARS.map((year) => (
            <option key={year} value={year}>
              {year}
            </option>
          ))}
        </select>
      </Field>

      <Field
        name="training_mode"
        error={errors.training_mode}
      >
        <select
          id="training_mode"
          name="training_mode"
          value={form.training_mode}
          onChange={(event) =>
            update(
              "training_mode",
              event.target.value
            )
          }
          aria-invalid={Boolean(errors.training_mode)}
        >
          <option value="">Select mode</option>

          {MODES.map((mode) => (
            <option key={mode} value={mode}>
              {mode}
            </option>
          ))}
        </select>
      </Field>

      <Field
        name="interested_course"
        error={errors.interested_course}
      >
        <select
          id="interested_course"
          name="interested_course"
          value={form.interested_course}
          onChange={(event) =>
            update(
              "interested_course",
              event.target.value
            )
          }
          aria-invalid={Boolean(errors.interested_course)}
        >
          <option value="">Select a course</option>

          {COURSES.map((course) => (
            <option key={course} value={course}>
              {course}
            </option>
          ))}
        </select>
      </Field>

      <div className="gq-field gq-field-demo">
        <label htmlFor="preferred_demo_date">
          Preferred demo date
        </label>

        <input
          id="preferred_demo_date"
          name="preferred_demo_date"
          type="date"
          min={today}
          value={form.preferred_demo_date}
          onChange={(event) =>
            update(
              "preferred_demo_date",
              event.target.value
            )
          }
        />
      </div>
    </div>
  );
}
