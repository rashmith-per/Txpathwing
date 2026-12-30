export default function GetQuoteSuccess() {
  return (
    <section
      className="gq-form-section"
      id="gq-enquiry"
      // The long form is replaced by a short card, so bring the message into view.
      ref={(node) => node?.scrollIntoView({ block: "center" })}
    >
      <div className="gq-form-layout gq-form-layout-success">
        <div
          className="gq-card gq-done"
          role="status"
          aria-live="polite"
        >
          <h2>Enquiry received!</h2>

          <p>
            Thank you for your interest in TX Pathwing.
            Your enquiry has been submitted, and our team will get in contact with you shortly.
          </p>
        </div>
      </div>
    </section>
  );
}
