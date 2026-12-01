// ============================================================
// LOCAL STORAGE
// ============================================================

let data = JSON.parse(localStorage.getItem("userData")) || [];

// Remove the old blank placeholder from your previous version
data = data.filter(item =>
  item &&
  item.name &&
  item.amount !== null &&
  item.id !== null
);

localStorage.setItem("userData", JSON.stringify(data));

// ============================================================
// DOM ELEMENTS
// ============================================================

let main = document.getElementById("main");

const namer = document.getElementById("namer");
const contactNumber = document.getElementById("contactNumber");
const amount = document.getElementById("amount");
const date = document.getElementById("date");
const description = document.getElementById("description");
const addDebt = document.getElementById("addDebt");
const clear = document.getElementById("clear");
const deleteData1 = document.getElementById("deleteData");

let totalDebt = document.getElementById("totalDebt");

let logField = document.getElementById("logField");
let loggers = document.getElementById("loggers");

let header = document.getElementById("header");
let aboutSection = document.getElementById("aboutSection");
let aboutButton = document.getElementById("aboutButton");
let paidVerify = document.getElementById("paidVerify");
let paidYes = document.getElementById("paidYes");
let paidNo = document.getElementById("paidNo");

// Installment generator elements
const installmentBorrower = document.getElementById("installmentBorrower");
const installmentDebt = document.getElementById("installmentDebt");
const installmentAmounts = document.getElementById("installmentAmounts");
const maxInstallments = document.getElementById("maxInstallments");
const generateInstallmentsButton = document.getElementById("generateInstallments");
const installmentMessage = document.getElementById("installmentMessage");
const installmentResults = document.getElementById("installmentResults");


// ============================================================
// RECURSIVE DEFINITION
// ============================================================

// Calculates accumulated debt using recursion

function calculateDebt(amounts, index = amounts.length - 1) {

  // BASE CASE
  // Stops recursion when there are no more amounts to add
  if (index < 0) {
    return 0;
  }

  // RECURSIVE CASE
  // Adds the current amount to the previous accumulated debt

  return Number(amounts[index]) +
         calculateDebt(amounts, index - 1);
}


// ============================================================
// BORROWER'S ACCUMULATED DEBT
// ============================================================

function getBorrowerTotal(name) {

  // Get all borrowing amounts belonging to the borrower
  const borrowerDebts = data
    .filter(item =>
      item.name.trim().toLowerCase() ===
      name.trim().toLowerCase()
    )
    .map(item => Number(item.amount));

  // Calculate using recursive definition

  return calculateDebt(borrowerDebts);
}


// ============================================================
// TOTAL DEBT RESPONSE
// ============================================================

function totalDebtResponse() {

  // Get all borrowing amounts
  const allDebts = data.map(item => Number(item.amount));

  // Calculate total using recursion

  let sum = calculateDebt(allDebts);

  console.log("Total Debt:", sum);

  // Display total debt

  totalDebt.textContent = "₱" + sum.toLocaleString("en-PH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}


// ============================================================
// MARK AS PAID
// ============================================================

function markAsPaid(id) {
  const debt = data.find(item => item.id === id);

  if (!debt) return;

  if (confirm(`Mark ${debt.name}'s debt of ₱${debt.amount} as paid?`)) {

    // Remove the paid transaction

    data = data.filter(item => item.id !== id);

    // Update LocalStorage

    localStorage.setItem("userData", JSON.stringify(data));

    // Refresh the displayed records and total

    load();
  }
}

// ============================================================
// EVENT LISTENERS FOR PAID BUTTONS
// ============================================================

function setupEventListeners() {

  document.querySelectorAll(".paid").forEach(button => {

    onclick(button, function () {

      const id = parseInt(this.getAttribute("data-id"));

      markAsPaid(id);

    });

  });

}

// ============================================================
// ABOUT SECTION
// ============================================================

function about() {

  aboutButton.addEventListener("click", function () {

    if (aboutSection.style.left !== "0vw") {

      aboutSection.style.left = "0vw";

    } else {

      aboutSection.style.left = "-50vw";

    }

  });

}

// ============================================================
// DELETE ALL DATA
// ============================================================

function deleteAll() {

  onclick(deleteData1, function () {

    if (confirm("Are you sure you want to delete all debt records?")) {

      data = [];

      localStorage.setItem("userData", JSON.stringify(data));

      load();

    }

  });

}

// ============================================================
// REUSABLE ONCLICK FUNCTION
// ============================================================

function onclick(a, funct) {

  a.addEventListener("click", funct);

}


// ============================================================
// CLEAR FORM
// ============================================================

function clearForm() {

  onclick(clear, function () {
    namer.value = "";
    contactNumber.value = "";
    amount.value = "";
    date.value = "";
    description.value = "";

  });

}


// ============================================================
// LOAD BORROWING RECORDS
// ============================================================

function load() {

  // Clear previous records to prevent duplication

  loggers.innerHTML = "";

  for (let i = 0; i < data.length; i++) {

    // Get the current borrower's accumulated debt
    const borrowerTotal = getBorrowerTotal(data[i].name);

    loggers.innerHTML += `

      <fieldset class="logField">

        <div>

          <h5>Name: ${data[i].name}</h5>

          <h6>Contact Number: ${data[i].contactnumber}</h6>

          <h6 id="borrowed">
            Utang: <u>₱${Number(data[i].amount).toLocaleString("en-PH")}</u>
          </h6>

          <h6 id="borrowedDate">
            Date: ${data[i].date}
          </h6>
          <h6>
            Description: ${data[i].description}
          </h6>

          <h6>
            Accumulated Debt:
            <u>₱${borrowerTotal.toLocaleString("en-PH")}</u>
          </h6>

        </div>

        <div>

          <button class="paid" data-id="${data[i].id}">
            Paid
          </button>

        </div>

      </fieldset>

      <br>

    `;

  }

  // Update the total debt display

  totalDebtResponse();

  // Activate paid buttons

  setupEventListeners();

  // Refresh installment generator borrower list
  populateInstallmentBorrowers();

}


// ============================================================
// ADD NEW UTANG
// ============================================================

function newUtang() {

  onclick(addDebt, function () {

    const nameValue = namer.value.trim();
    const contactNumberValue = contactNumber.value.trim();
    const amountValue = amount.value.trim();
    const dateValue = date.value.trim();
    const descValue = description.value.trim();

    // Validate required fields
    if (!nameValue || !amountValue || !dateValue || !contactNumberValue) {

      alert("Please fill in all required fields!");

      return;

    }

    // Validate amount

    if (!Number.isFinite(Number(amountValue)) ||
        Number(amountValue) <= 0) {

      alert("Please enter a valid borrowing amount!");

      return;

    }

    // Generate a unique ID

    const newID = data.length > 0
      ? Math.max(...data.map(item => Number(item.id))) + 1
      : 1;

    // Create new borrowing record
    const newEntry = {

      name: nameValue,
      contactnumber: contactNumberValue,
      amount: Number(amountValue),
      date: dateValue,
      description: descValue,
      id: newID

    };

    // Add to array

    data.push(newEntry);

    // Save to LocalStorage

    localStorage.setItem("userData", JSON.stringify(data));

    console.log("New object added:", newEntry);

    // Refresh the records and recursive total

    load();

    // Clear form after adding
    namer.value = "";
    contactNumber.value = "";
    amount.value = "";
    date.value = "";
    description.value = "";

  });

}


// ============================================================
// INSTALLMENT PLAN GENERATOR — COMBINATION
// ============================================================

// Get each distinct borrower name from the existing records.
function populateInstallmentBorrowers() {
  const previousName = installmentBorrower.value;

  const borrowerNames = [...new Set(
    data.map(item => item.name.trim())
  )];

  installmentBorrower.innerHTML = "";

  if (borrowerNames.length === 0) {
    const option = document.createElement("option");
    option.value = "";
    option.textContent = "No borrowers available";
    installmentBorrower.appendChild(option);
    installmentDebt.textContent = "₱0.00";
    installmentResults.innerHTML = "";
    return;
  }

  borrowerNames.forEach(name => {
    const option = document.createElement("option");
    option.value = name;
    option.textContent = name;
    installmentBorrower.appendChild(option);
  });

  if (borrowerNames.includes(previousName)) {
    installmentBorrower.value = previousName;
  }

  updateInstallmentDebt();
}

// Show the selected borrower's accumulated debt.
function updateInstallmentDebt() {
  const selectedName = installmentBorrower.value;

  if (!selectedName) {
    installmentDebt.textContent = "₱0.00";
    return;
  }

  const debt = getBorrowerTotal(selectedName);

  installmentDebt.textContent = "₱" + debt.toLocaleString("en-PH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });

  installmentResults.innerHTML = "";
  installmentMessage.textContent = "";
}

// Read and validate the installment amounts entered by the user.
function readInstallmentAmounts() {
  const amounts = installmentAmounts.value
    .split(",")
    .map(value => Number(value.trim()));

  if (
    amounts.length === 0 ||
    amounts.some(value => !Number.isFinite(value) || value <= 0)
  ) {
    throw new Error("Enter valid amounts separated by commas.");
  }

  // Remove duplicate values and sort from smallest to largest.
  return [...new Set(amounts.map(value => Math.round(value * 100)))]
    .sort((a, b) => a - b);
}

/*
  Combination generator with repetition.

  It finds groups of installment amounts that add up exactly to the
  borrower's debt. Repeated values are allowed (for example, 500 + 500).

  startIndex prevents reversed duplicates:
  100 + 500 is generated, but 500 + 100 is not generated again.

  Amounts are handled as cents to avoid common decimal precision errors.
*/
function findInstallmentCombinations(targetAmount, availableAmounts, maxCount, limit = 30) {
  const combinations = [];
  const targetCents = Math.round(targetAmount * 100);

  function search(startIndex, remaining, currentCombination) {
    if (combinations.length >= limit) return;

    if (remaining === 0) {
      if (currentCombination.length > 0) {
        combinations.push([...currentCombination]);
      }
      return;
    }

    if (currentCombination.length >= maxCount) return;

    for (let i = startIndex; i < availableAmounts.length; i++) {
      const currentAmount = availableAmounts[i];

      if (currentAmount > remaining) break;

      currentCombination.push(currentAmount);

      // Pass i again to allow the same amount to be used more than once.
      search(i, remaining - currentAmount, currentCombination);

      currentCombination.pop();

      if (combinations.length >= limit) return;
    }
  }

  search(0, targetCents, []);
  return combinations;
}

// Generate all matching plans and display the results.
function generateInstallmentPlans() {
  const selectedName = installmentBorrower.value;

  if (!selectedName) {
    installmentMessage.textContent = "Please add a borrower first.";
    installmentResults.innerHTML = "";
    return;
  }

  const targetDebt = getBorrowerTotal(selectedName);

  if (targetDebt <= 0) {
    installmentMessage.textContent = "This borrower has no outstanding debt.";
    installmentResults.innerHTML = "";
    return;
  }

  let availableAmounts;

  try {
    availableAmounts = readInstallmentAmounts();
  } catch (error) {
    installmentMessage.textContent = error.message;
    installmentResults.innerHTML = "";
    return;
  }

  const maxCount = Number(maxInstallments.value);

  const combinations = findInstallmentCombinations(
    targetDebt,
    availableAmounts,
    maxCount
  );

  installmentResults.innerHTML = "";

  if (combinations.length === 0) {
    installmentMessage.textContent =
      "No exact payment plans found. Try different installment amounts or allow more installments.";
    return;
  }

  installmentMessage.textContent =
    `Found ${combinations.length}${combinations.length === 30 ? " or more" : ""} possible plan(s).`;

  combinations.forEach((combination, index) => {
    const plan = document.createElement("div");
    plan.className = "installment-plan";

    const title = document.createElement("h4");
    title.textContent = `Plan ${index + 1}`;

    const payments = document.createElement("p");
    payments.className = "installment-payments";
    payments.textContent = combination
      .map(amount => "₱" + (amount / 100).toLocaleString("en-PH", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      }))
      .join(" + ");

    const total = document.createElement("p");
    total.textContent = "Total: " + "₱" + (
      combination.reduce((sum, amount) => sum + amount, 0) / 100
    ).toLocaleString("en-PH", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });

    const count = document.createElement("p");
    count.textContent = `Number of payments: ${combination.length}`;

    plan.appendChild(title);
    plan.appendChild(payments);
    plan.appendChild(total);
    plan.appendChild(count);

    installmentResults.appendChild(plan);
  });
}


//USERFEEDBACK FUNCTIONS
const feedbackButton = document.getElementById('feedbackSubmit');
function sendFeedback(){
  const feedbackParams = {

    feedbackname: document.getElementById("feedbackname").value,

    feedbackemail: document.getElementById("feedbackemail").value,

    feedbackFeedback: document.getElementById("feedbackFeedback").value

  };
  emailjs.send("service_rr839h4", "template_g0j8rc3", feedbackParams)
    .then(() => {

      alert("Thank you for your feedback!");

    })
    .catch(error => {

      console.error("Feedback sending failed:", error);

      alert("Unable to send feedback. Please try again.");

    });

}

feedbackButton.addEventListener("click", () => {

  sendFeedback();

});

// ============================================================
// INITIALIZE FUNCTIONS
// ============================================================

about();

deleteAll();

clearForm();

load();

newUtang();

// Installment generator events
installmentBorrower.addEventListener("change", updateInstallmentDebt);
generateInstallmentsButton.addEventListener("click", generateInstallmentPlans);
