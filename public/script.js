const form = document.getElementById("loanForm");
const statusMessage = document.getElementById("statusMessage");

function bindAddressCopy(sourcePrefix, targetPrefix, fields, checkboxId) {
  const checkbox = document.getElementById(checkboxId);
  const sourceElements = fields.map((field) =>
    document.getElementById(`${sourcePrefix}${field}`),
  );
  const targetElements = fields.map((field) =>
    document.getElementById(`${targetPrefix}${field}`),
  );

  const syncValues = () => {
    sourceElements.forEach((sourceEl, index) => {
      const targetEl = targetElements[index];
      targetEl.value = sourceEl.value;
    });
  };

  const toggleReadonly = () => {
    const isChecked = checkbox.checked;
    targetElements.forEach((targetEl) => {
      targetEl.readOnly = isChecked;
      targetEl.classList.toggle("is-readonly", isChecked);
    });
  };

  checkbox.addEventListener("change", () => {
    toggleReadonly();
    if (checkbox.checked) {
      syncValues();
    }
  });

  sourceElements.forEach((sourceEl) => {
    sourceEl.addEventListener("input", () => {
      if (checkbox.checked) {
        syncValues();
      }
    });
  });
}

bindAddressCopy(
  "applicantPresent",
  "applicantPermanent",
  [
    "HouseStreet",
    "PoliceStation",
    "Address",
    "State",
    "District",
    "Block",
    "Village",
    "GramPanchayat",
    "PinCode",
  ],
  "copyApplicantAddress",
);

bindAddressCopy(
  "guarantorPresent",
  "guarantorPermanent",
  [
    "HouseStreet",
    "Ward",
    "PoliceStation",
    "State",
    "District",
    "Block",
    "Village",
    "GramPanchayat",
    "PinCode",
  ],
  "copyGuarantorAddress",
);

form.addEventListener("submit", (event) => {
  event.preventDefault();
  statusMessage.classList.remove("status-success", "status-error");

  if (!form.checkValidity()) {
    form.reportValidity();
    statusMessage.textContent =
      "Please complete all required fields before submitting.";
    statusMessage.classList.add("status-error");
    return;
  }

  statusMessage.textContent =
    "Application submitted successfully. Our team will contact you shortly.";
  statusMessage.classList.add("status-success");
});
