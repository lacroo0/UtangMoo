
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
    contactnumber.value = "";
    amount.value = "";
    date.value = "";
    description.value = "";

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
