// Toggle dark mode function
function toggleDarkMode() {
  const enabled = document.getElementById('dark-mode-toggle').checked;
  if (enabled) {
    document.body.classList.add('dark-mode');
  } else {
    document.body.classList.remove('dark-mode');
  }
}
const WITHDRAWAL_DAYS = {
        "Starter Plan": 1, // Monday
        "Growth Plan": 2, // Tuesday
        "Pro Plan": 3, // Wednesday
        "Elite Plan": 4, // Thursday
        "Master Plan": 5, // Friday
      };

      const MIN_WITHDRAWALS = {
        "Starter Plan": 5000,
        "Growth Plan": 10000,
        "Pro Plan": 20000,
        "Elite Plan": 30000,
        "Master Plan": 50000,
      };
      const ADMIN_USERNAME = "admin";
      let isLogin = true;
      let currentUser = "";
      let currentSelectedPlan = null;

      const plans = [
        { name: "Starter Plan", amount: 15000, weekly: 5000, duration: 4 },
        { name: "Growth Plan", amount: 45000, weekly: 15000, duration: 4 },
        { name: "Pro Plan", amount: 70000, weekly: 23000, duration: 4 },
        { name: "Elite Plan", amount: 100000, weekly: 33000, duration: 4 },
        { name: "Master Plan", amount: 200000, weekly: 66000, duration: 4 },
      ];

      function toggleAuth() {
        isLogin = !isLogin;
        document.getElementById("auth-title").innerText = isLogin
          ? "Login"
          : "Sign Up";
        document.querySelector("#auth button").innerText = isLogin
          ? "Login"
          : "Sign Up";
        document.querySelector(".toggle").innerText = isLogin
          ? "Don't have an account? Sign up"
          : "Already have an account? Login";
        document.getElementById("referral-field").style.display = isLogin
          ? "none"
          : "block";
        document.getElementById("reset-box").style.display = "none";
      }

      function togglePassword() {
        const pw = document.getElementById("password");
        pw.type = pw.type === "password" ? "text" : "password";
      }

      function showResetBox() {
        document.getElementById("reset-box").style.display = "block";
      }
      

     // Add this to your existing code
function loadUserListForPasswordReset() {
 
// it stops here.

    const select = document.getElementById('password-user-select');
    select.innerHTML = '<option value="">Select User</option>';
    
    for(let key in localStorage) {
        if(key.startsWith('user_')) {
            const user = JSON.parse(localStorage.getItem(key));
            const option = document.createElement('option');
            option.value = user.username;
            option.textContent = user.username;
            select.appendChild(option);
        }
    }
}

function adminChangePassword() {
    const username = document.getElementById('password-user-select').value;
    const newPassword = document.getElementById('new-user-password').value;
    const resultDiv = document.getElementById('password-change-result');

    if(!username || !newPassword) {
        resultDiv.innerHTML = '<span class="error">Please select user and enter new password</span>';
        return;
    }

    if(newPassword.length < 6) {
        resultDiv.innerHTML = '<span class="error">Password must be at least 6 characters</span>';
        return;
    }

    const userKey = 'user_' + username;
    const userData = JSON.parse(localStorage.getItem(userKey));
    
    if(!userData) {
        resultDiv.innerHTML = '<span class="error">User not found</span>';
        return;
    }

    // Update password
    userData.password = newPassword;
    userData.history.push(`${new Date().toLocaleString()}: Password reset by admin`);
    
    // Save changes
    localStorage.setItem(userKey, JSON.stringify(userData));
    
    // Clear and show success
    document.getElementById('new-user-password').value = '';
    resultDiv.innerHTML = '<span class="success">Password changed successfully for ' + username + '</span>';
    
    // Reload user list
    loadUserListForPasswordReset();
}

// Call this when admin panel loads
loadUserListForPasswordReset();
    
    // Clear fields
    document.getElementById('edit-user-newpass').value = '';

      function resetPassword() {
        const user = document.getElementById("reset-user").value;
        const newPass = document.getElementById("new-pass").value;
        if (!user || !newPass) return alert("Fill all fields");
        const data = JSON.parse(localStorage.getItem("user_" + user));
        if (!data) return alert("User not found");
        data.password = newPass;
        localStorage.setItem("user_" + user, JSON.stringify(data));
        alert("Password reset successful.");
        document.getElementById("reset-box").style.display = "none";
      }

      function handleAuth() {
        const username = document.getElementById("username").value;
        const password = document.getElementById("password").value;
        const referral = document.getElementById("referral-code").value;
        if (!username || !password) return alert("Fill all fields");

        if (isLogin) {
          const user = JSON.parse(localStorage.getItem("user_" + username));
          if (user && user.password === password) {
            currentUser = username;
            document.getElementById("auth").style.display = "none";
            document.getElementById("dashboard").style.display = "block";
            document.getElementById("referral-box").style.display = "block";
            document.getElementById("user-display").innerText = username;

            // Load referral code
            loadReferralCode();

            if (username === ADMIN_USERNAME) {
              document.getElementById("admin-panel").style.display = "block";
              loadUsers();
              loadAdminLogs();
            }
            loadPlans();
            loadHistory();
            loadReferrals();
            updateBalance();
          } else alert("Invalid login");
        } else {
          // Generate a referral code for new users
          const referralCode = generateReferralCode(username);
          let referrals = [];
          let referralBonus = 0;

          if (referral && referral !== username) {
            const refUser = JSON.parse(
              localStorage.getItem("user_" + referral)
            );
            if (refUser) {
              // Add bonus to referrer
              refUser.balance = (refUser.balance || 0) + 1000;
              refUser.referrals = refUser.referrals || [];
              refUser.referrals.push(username);
              refUser.referralEarnings = (refUser.referralEarnings || 0) + 1000;
              refUser.history.push(
                `${new Date().toLocaleString()}: Earned ₦1000 for referring ${username}`
              );
              localStorage.setItem("user_" + referral, JSON.stringify(refUser));

              // Track who referred this user
              referralBonus = 1000; // Bonus for being referred
              referrals = [referral];
            }
          }

          localStorage.setItem(
            "user_" + username,
            JSON.stringify({
              username,
              password,
              balance: referralBonus, // New users get bonus if they used a referral code
              investments: [],
              safelocks: [],
              history: [
                referral
                  ? `${new Date().toLocaleString()}: Signed up with referral code (Bonus ₦1000)`
                  : `${new Date().toLocaleString()}: Account created`,
              ],
              referrals: [],
              referralCode,
              referralEarnings: 0,
            })
          );

          alert(
            `Signup successful! ${
              referral ? "₦1000 referral bonus added to your account" : ""
            }`
          );
          toggleAuth();
        }
      }

      // Generate a unique referral code
      function generateReferralCode(username) {
        // Create a code based on username + random number
        const randomNum = Math.floor(1000 + Math.random() * 9000);
        return `${username.substring(0, 3)}${randomNum}`.toUpperCase();
      }

      // Load the user's referral code
      function loadReferralCode() {
        const user = JSON.parse(localStorage.getItem("user_" + currentUser));
        const referralCode =
          user.referralCode || generateReferralCode(currentUser);

        // Save if it didn't exist
        if (!user.referralCode) {
          user.referralCode = referralCode;
          localStorage.setItem("user_" + currentUser, JSON.stringify(user));
        }

        document.getElementById("user-referral-code").textContent =
          referralCode;

        // Update referral stats
        document.getElementById("referral-count").textContent =
          user.referrals?.length || 0;
        document.getElementById("referral-earnings").textContent =
          user.referralEarnings?.toLocaleString() || 0;
      }

      // Copy referral code to clipboard
      function copyReferralCode() {
        const code = document.getElementById("user-referral-code").textContent;
        navigator.clipboard.writeText(code).then(() => {
          const msg = document.getElementById("copy-message");
          msg.style.display = "block";
          setTimeout(() => (msg.style.display = "none"), 2000);
        });
      }

      function updateBalance() {
        const user = JSON.parse(localStorage.getItem("user_" + currentUser));
        document.getElementById("user-balance").innerText = (
          user.balance || 0
        ).toLocaleString();
      }

      function logout() {
        // Show custom modal for logout confirmation
        const modal = document.getElementById("logout-modal");
        modal.style.display = "flex";

        // YES button handler
        document.getElementById("logout-yes").onclick = function() {
          modal.style.display = "none";
          currentUser = "";
          [
            "dashboard",
            "about",
            "payment",
            "withdraw",
            "safelock",
            "settings",
          ].forEach((id) => {
            document.getElementById(id).style.display = "none";
          });
          document.getElementById("referral-box").style.display = "none";
          document.getElementById("auth").style.display = "block";
        };

        // NO button handler
        document.getElementById("logout-no").onclick = function() {
          modal.style.display = "none";
        };
      }

      function showSection(id) {
        [
          "dashboard",
          "about",
          "payment",
          "withdraw",
          "safelock",
          "settings",
        ].forEach((sec) => {
          document.getElementById(sec).style.display = "none";
        });
        document.getElementById(id).style.display = "block";
        if (id === "payment") loadPayments();
        if (id === "safelock") loadSafeLocks();
      }

      function loadPlans() {
        const body = document.getElementById("plans-body");
        body.innerHTML = "";

        plans.forEach((p, i) => {
          const row = document.createElement("tr");
          row.style.cursor = "pointer";
          row.onclick = () => selectPlan(i);
          row.innerHTML = `
            <td>${p.name}</td>
            <td>₦${p.amount.toLocaleString()}</td>
            <td>₦${p.weekly.toLocaleString()}</td>
            <td>${p.duration} weeks</td>
            <td>✅</td>
            <td><button class="select-btn" onclick="event.stopPropagation(); selectPlan(${i})">Select</button></td>
          `;
          body.appendChild(row);
        });
      }

      function selectPlan(planIndex) {
        const plan = plans[planIndex];
        document.getElementById("pay-amount").value = plan.amount;
        currentSelectedPlan = planIndex;

        document.getElementById(
          "payment-plan-info"
        ).innerHTML = `Paying for: <strong>${
          plan.name
        }</strong> (₦${plan.amount.toLocaleString()})`;

        showSection("payment");
      }

      function processPayment() {
        const amt = parseFloat(document.getElementById("pay-amount").value);
        const cardNum = document.querySelector('#payment input[placeholder="Card Number"]').value.trim();
        const expiry = document.querySelector('#payment input[placeholder="Expiry"]').value.trim();
        const cvv = document.querySelector('#payment input[placeholder="CVV"]').value.trim();

        // Validate all fields with custom error messages
        const paymentMsg = document.getElementById("payment-log");
        paymentMsg.style.color = "red";
        if (!amt || amt <= 0) {
          paymentMsg.textContent = "Amount is required and must be greater than zero.";
          return;
        }
        if (!cardNum || !/^\d{12,19}$/.test(cardNum.replace(/\s+/g, ''))) {
          paymentMsg.textContent = "Card Number must be 12-19 digits (no spaces).";
          return;
        }
        if (!expiry || !/^\d{2}\/\d{2}$/.test(expiry)) {
          paymentMsg.textContent = "Expiry must be in MM/YY format (e.g. 09/25).";
          return;
        }
        if (!cvv || !/^\d{3,4}$/.test(cvv)) {
          paymentMsg.textContent = "CVV must be 3 or 4 digits.";
          return;
        }
        paymentMsg.textContent = "";

        const user = JSON.parse(localStorage.getItem("user_" + currentUser));
        const plan = plans[currentSelectedPlan];

        // Paystack integration
        let handler = PaystackPop.setup({
          key: 'pk_test_001c5f24b651c5733aa44c5abd0b43746ca9070b', // Replace with your public key
          email: user.username + '@gmail.com', // Use username as email
          amount: amt * 100, // Paystack expects amount in kobo
          currency: 'NGN',
          callback: function(response) {
            // Payment successful
            user.balance = (user.balance || 0) + amt;
            user.investments.push(plan);
            user.history.push(
              `${new Date().toLocaleString()}: Paid ₦${amt} in ${plan.name} via Paystack (Ref: ${response.reference})`
            );
            localStorage.setItem("user_" + currentUser, JSON.stringify(user));
            alert(`Payment successful! You've invested in ${plan.name}`);
            updateBalance();
            loadHistory();
            showSection("dashboard");
          },
          onClose: function() {
            alert('Payment window closed.');
          }
        });
        handler.openIframe();
      }

      function creditUserBalance() {
    let username = document.getElementById("creditUsername").value.trim();
    let amount = parseFloat(document.getElementById("creditAmount").value);
    let users = JSON.parse(localStorage.getItem("users")) || [];

    let user = users.find(u => u.username === username);
    if(user) {
        user.balance = (user.balance || 0) + amount;
        localStorage.setItem("users", JSON.stringify(users));
        alert(`Credited ₦${amount} to ${username}'s account.`);
    } else {
        alert("User not found.");
    }
}

      function withdraw() {
        const plan = document.getElementById("withdraw-plan").value;
        const amt = parseFloat(
          document.getElementById("withdraw-amount").value
        );
        const messageDiv = document.getElementById("withdraw-message");

        if (!plan) {
          messageDiv.textContent = "Please select your investment plan";
          messageDiv.style.color = "red";
          return;
        }

        if (!checkWithdrawDay(plan)) {
          const days = [
            "Sunday",
            "Monday",
            "Tuesday",
            "Wednesday",
            "Thursday",
            "Friday",
            "Saturday",
          ];
          messageDiv.textContent = `Withdrawals for ${plan} are only available on ${
            days[WITHDRAWAL_DAYS[plan]]
          }`;
          messageDiv.style.color = "red";
          return;
        }

        const minAmount = MIN_WITHDRAWALS[plan];
        if (!amt || amt < minAmount) {
          messageDiv.textContent = `Minimum withdrawal for ${plan} is ₦${minAmount.toLocaleString()}`;
          messageDiv.style.color = "red";
          return;
        }

        const user = JSON.parse(localStorage.getItem("user_" + currentUser));
        if (user.balance >= amt) {
          user.balance -= amt;
          user.history.push(
            `${new Date().toLocaleString()}: Withdrew ₦${amt} from ${plan}`
          );
          localStorage.setItem("user_" + currentUser, JSON.stringify(user));

          messageDiv.textContent = `Withdrawal of ₦${amt.toLocaleString()} successful!`;
          messageDiv.style.color = "green";

          updateBalance();
          loadHistory();
        } else {
          messageDiv.textContent = "Insufficient balance";
          messageDiv.style.color = "red";
        }
      }

      function updateWithdrawDay() {
        const plan = document.getElementById("withdraw-plan").value;
        const dayInfo = document.getElementById("withdraw-day-info");

        if (!plan) {
          dayInfo.textContent = "";
          return;
        }

        const today = new Date().getDay();
        const withdrawDay = WITHDRAWAL_DAYS[plan];
        const days = [
          "Sunday",
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday",
        ];

        dayInfo.textContent = `Withdrawal day: ${days[withdrawDay]}`;
        document.getElementById("withdraw-amount").min = MIN_WITHDRAWALS[plan];
      }

      function checkWithdrawDay(plan) {
        const today = new Date().getDay();
        return today === WITHDRAWAL_DAYS[plan];
      }

      function previewSafeLock() {
        const amount = parseFloat(
          document.getElementById("safelock-amount").value
        );
        const duration = parseInt(
          document.getElementById("safelock-duration").value
        );
        const output = document.getElementById("safelock-preview");

        if (!amount || amount < 10000 || !duration) {
          output.innerText = "";
          return;
        }

        const percentageMap = {
          1: 0.1,
          2: 0.10,
          4: 0.2,
          12: 0.5,
          24: 0.5,
        };

        const rate = percentageMap[duration] || 0.05;
        const profit = Math.floor(
          amount * rate * (duration / (duration > 4 ? 4 : 1))
        );
        const total = amount + profit;

        output.innerText = `Profit: ₦${profit.toLocaleString()} | Total Return: ₦${total.toLocaleString()} at ${
          rate * 100
        }%/week`;
      }

      function startSafeLock() {
        const amount = parseFloat(
          document.getElementById("safelock-amount").value
        );
        const duration = parseInt(
          document.getElementById("safelock-duration").value
        );

        if (!amount || amount < 10000) {
          alert("Minimum ₦10,000 required");
          return;
        }
        if (!duration) {
          alert("Select duration");
          return;
        }

        // Get user data
        const user = JSON.parse(localStorage.getItem("user_" + currentUser));

        // Check if user has sufficient balance
        if (user.balance < amount) {
          alert("Insufficient balance");
          return;
        }

        // Calculate profit
        const percentageMap = {
          1: 0.1,
          2: 0.10,
          4: 0.2,
          12: 0.5,
          24: 0.5,
        };

        const rate = percentageMap[duration] || 0.05;
        const profit = Math.floor(
          amount * rate * (duration / (duration > 4 ? 4 : 1))
        );

        // Deduct the amount from main balance immediately
        user.balance -= amount;

        // Add the profit to the balance
        user.balance += profit;

        // Record the safelock transaction
        user.safelocks = user.safelocks || [];
        user.safelocks.push(
          `${new Date().toLocaleString()}: Locked ₦${amount} for ${duration} week(s) at ${
            rate * 100
          }% weekly → Earned ₦${profit}`
        );

        // Add to transaction history
        user.history.push(
          `${new Date().toLocaleString()}: Safe Lock ₦${amount} x ${duration} weeks (${
            rate * 100
          }%/week) → Profit ₦${profit}`
        );

        // Save updated user data
        localStorage.setItem("user_" + currentUser, JSON.stringify(user));

        // Update UI
        alert(
          `Safe Lock successful! ₦${amount} deducted from your balance. Profit: ₦${profit}`
        );
        loadSafeLocks();
        loadHistory();
        updateBalance();

        // Clear the form
        document.getElementById("safelock-amount").value = "";
        document.getElementById("safelock-duration").value = "";
        document.getElementById("safelock-preview").innerText = "";
      }

      function loadSafeLocks() {
        const user = JSON.parse(localStorage.getItem("user_" + currentUser));
        const log = user.safelocks || [];
        document.getElementById("safelock-log").innerHTML = log.length
          ? log.map((i) => "• " + i).join("<br>")
          : "No safe locks yet.";
      }

      function loadHistory() {
        const user = JSON.parse(localStorage.getItem("user_" + currentUser));
        const log = user.history || [];
        document.getElementById("history-log").innerHTML = log.length
          ? log.map((i) => "• " + i).join("<br>")
          : "No investment history yet.";
      }

      function loadPayments() {
        const user = JSON.parse(localStorage.getItem("user_" + currentUser));
        const log = user.history?.filter((h) => h.includes("Paid ₦")) || [];
        document.getElementById("payment-log").innerHTML = log.length
          ? log.map((i) => "• " + i).join("<br>")
          : "No payment history.";
      }

      function loadUsers() {
        const list = document.getElementById("user-list");
        list.innerHTML = "";
        for (let key in localStorage) {
          if (key.startsWith("user_")) {
            const user = JSON.parse(localStorage.getItem(key));
            list.innerHTML += `
        <p>
          <strong>${user.username}</strong> — Balance: ₦${user.balance || 0}<br>
          <button onclick="deleteUser('${user.username}')">❌ Delete</button>
        </p>`;
          }
        }
      }

      function deleteUser(username) {
        if (confirm("Are you sure to delete " + username + "?")) {
          localStorage.removeItem("user_" + username);
          alert("User deleted");
          loadUsers();
        }
      }

      function loadReferrals() {
        const user = JSON.parse(localStorage.getItem("user_" + currentUser));
        const list = user.referrals || [];

        if (list.length > 0) {
          let html =
            "<table><tr><th>Username</th><th>Join Date</th><th>Earned</th></tr>";
          list.forEach((ref) => {
            const refUser = JSON.parse(localStorage.getItem("user_" + ref));
            const joinDate = refUser?.history[0]?.split(":")[0] || "Unknown";
            html += `<tr><td>${ref}</td><td>${joinDate}</td><td>₦1000</td></tr>`;
          });
          html += "</table>";
          document.getElementById("referral-list").innerHTML = html;
        } else {
          document.getElementById("referral-list").innerHTML =
            "No referrals yet. Share your code to earn!";
        }

        // Update stats
        document.getElementById("referral-count").textContent = list.length;
        document.getElementById("referral-earnings").textContent = (
          user.referralEarnings || 0
        ).toLocaleString();
      }

      function broadcastMessage() {
        const msg = document.getElementById("admin-message").value.trim();
        if (!msg) return alert("Message is empty.");
        for (let key in localStorage) {
          if (key.startsWith("user_") && key !== "user_admin") {
            const user = JSON.parse(localStorage.getItem(key));
            user.history.push(
              `${new Date().toLocaleString()}: 📢 Admin: ${msg}`
            );
            localStorage.setItem(key, JSON.stringify(user));
          }
        }
        alert("Message sent to all users.");
        document.getElementById("admin-message").value = "";
      }

      function loadAdminLogs() {
        let investments = [],
          withdrawals = [],
          referrals = [],
          safelocks = [];
        for (let key in localStorage) {
          if (key.startsWith("user_")) {
            const u = JSON.parse(localStorage.getItem(key));
            const h = u.history || [];
            investments.push(...h.filter((i) => i.includes("Invested")));
            withdrawals.push(...h.filter((i) => i.includes("Withdrew")));
            referrals.push(...h.filter((i) => i.includes("referring")));
            safelocks.push(...h.filter((i) => i.includes("Safe Lock")));
          }
        }
        document.getElementById("admin-investments").innerHTML =
          investments.length
            ? investments.map((i) => "• " + i).join("<br>")
            : "No investments.";
        document.getElementById("admin-withdrawals").innerHTML =
          withdrawals.length
            ? withdrawals.map((i) => "• " + i).join("<br>")
            : "No withdrawals.";
        document.getElementById("admin-referrals").innerHTML = referrals.length
          ? referrals.map((i) => "• " + i).join("<br>")
          : "No referrals.";
        document.getElementById("admin-safelocks").innerHTML = safelocks.length
          ? safelocks.map((i) => "• " + i).join("<br>")
          : "No safe locks.";
      }
      //balance display after safelock deduction
      function updateBalance() {
    const user = JSON.parse(localStorage.getItem("user_" + currentUser));
    const balanceElement = document.getElementById("user-balance");
    
    // Format with commas and 2 decimal places
    balanceElement.innerText = user.balance.toLocaleString('en-NG', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
    
    // Make it flash red when updated
    balanceElement.style.color = "red";
    setTimeout(() => {
        balanceElement.style.color = "#27ae60";
    }, 1000);
}

      function changePassword() {
        const currentPass = document.getElementById("current-password").value;
        const newPass = document.getElementById("new-password").value;
        const confirmPass = document.getElementById("confirm-password").value;
        const messageDiv = document.getElementById("password-message");

        // Reset message
        messageDiv.style.display = "none";

        // Validate inputs
        if (!currentPass || !newPass || !confirmPass) {
          showPasswordMessage("Please fill in all fields", "error");
          return;
        }

        if (newPass !== confirmPass) {
          showPasswordMessage("New passwords do not match", "error");
          return;
        }

        if (newPass.length < 6) {
          showPasswordMessage(
            "Password must be at least 6 characters",
            "error"
          );
          return;
        }

        // Get user data
        const user = JSON.parse(localStorage.getItem("user_" + currentUser));

        // Verify current password
        if (user.password !== currentPass) {
          showPasswordMessage("Current password is incorrect", "error");
          return;
        }

        // Update password
        user.password = newPass;
        localStorage.setItem("user_" + currentUser, JSON.stringify(user));

        // Clear fields
        document.getElementById("current-password").value = "";
        document.getElementById("new-password").value = "";
        document.getElementById("confirm-password").value = "";

        // Show success message
        showPasswordMessage("Password changed successfully!", "success");

        // Add to history
        user.history.push(`${new Date().toLocaleString()}: Changed password`);
        localStorage.setItem("user_" + currentUser, JSON.stringify(user));
      }

      function showPasswordMessage(message, type) {
        const messageDiv = document.getElementById("password-message");
        messageDiv.textContent = message;
        messageDiv.className = `settings-message ${type}`;
        messageDiv.style.display = "block";
      }

      document.addEventListener("DOMContentLoaded", function () {
        document.querySelectorAll(".amount-btn").forEach((btn) => {
          btn.addEventListener("click", function () {
            document.getElementById("withdraw-amount").value =
              this.getAttribute("data-amount");
          });
        });
      });