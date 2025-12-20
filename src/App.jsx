import { useState, useEffect } from "react";
import "./App.css";

export default function App() {
  const [username, setUsername] = useState(
    localStorage.getItem("username") || ""
  );
  const [loggedIn, setLoggedIn] = useState(
    localStorage.getItem("username") ? true : false
  );

  const emptyExpenses = {
    transport: 0,
    makeup: 0,
    food: 0,
    medical: 0,
  };

  const [expenses, setExpenses] = useState(emptyExpenses);

  useEffect(() => {
    setExpenses(emptyExpenses);

    // Load Hylid Bridge dynamically
    const script = document.createElement("script");
    script.src =
      "https://cdn.marmot-cloud.com/npm/hylid-bridge/2.10.0/index.js";
    script.async = true;

    script.onload = () => {
      console.log("Hylid Bridge loaded successfully");
    };

    script.onerror = () => {
      console.error("Failed to load Hylid Bridge");
    };

    document.body.appendChild(script);

    return () => {
      if (document.body.contains(script)) {
        document.body.removeChild(script);
      }
    };
  }, []);

  const handleLogin = () => {
    if (username.trim() !== "") {
      localStorage.setItem("username", username);
      setLoggedIn(true);
    }
  };

  // Existing phone auth
  const getAuthCode = () => {
    if (typeof my === "undefined") {
      alert("Auth يعمل فقط داخل QI Mini App");
      return;
    }

    my.getAuthCode({
      scopes: ["auth_base"],
      success: (res) => {
        my.alert({
          content: res.authCode,
        });
      },
      fail: (res) => {
        console.log(res.authErrorScopes);
      },
    });
  };

  // ======== YOUR ADDED AUTH CODE (USER_ID + backend) ========
  const handleAuthWithUserId = () => {
    if (typeof my === "undefined") {
      alert("Auth يعمل فقط داخل QI Mini App");
      return;
    }

    my.getAuthCode({
      scopes: ["auth_base", "USER_ID"],
      success: (res) => {
        // Send res.authCode to merchant backend
        fetch("https://its.mouamle.space/api/auth-with-superQi", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            token: res.authCode,
          }),
        })
          .then((res) => res.json())
          .then((data) => {
            my.alert({
              content: "Login successful",
            });
          })
          .catch((err) => {
            let errorDetails = "";
            if (err && typeof err === "object") {
              errorDetails = JSON.stringify(err, null, 2);
            } else {
              errorDetails = String(err);
            }
            my.alert({
              content: "Error: " + errorDetails,
            });
          });
      },
      fail: (err) => {
        console.log("Authorization failed:", err.authErrorScopes);
      },
    });
  };
  // =========================================================

  const handleLogout = () => {
    localStorage.removeItem("username");
    setLoggedIn(false);
    setUsername("");
    setExpenses(emptyExpenses);
  };

  const handleChange = (e) => {
    const value = Math.max(0, Number(e.target.value));
    setExpenses({
      ...expenses,
      [e.target.name]: value,
    });
  };

  const weeklyTotal =
    expenses.transport + expenses.makeup + expenses.food + expenses.medical;

  const monthlyTotal = weeklyTotal * 4;

  if (!loggedIn) {
    return (
      <div className="phone">
        <div className="container login">
          <h2>💗 أهلاً بيچ</h2>

          <input
            type="text"
            placeholder="اسمچ"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />

          <button onClick={handleLogin}>دخول عادي</button>

          {/* <button className="phone-login-btn" onClick={getAuthCode}>
            تسجيل الدخول برقم الهاتف
          </button> */}

          {/* NEW BUTTON */}
          <button className="phone-login-btn" onClick={handleAuthWithUserId}>
            Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="phone">
      <div className="phone-header">Mini App</div>

      <div className="container">
        <div className="header">
          <span>👋 {username}</span>
          <button className="logout" onClick={handleLogout}>
            خروج
          </button>
        </div>

        <h1>💗 مصروفاتي</h1>

        <div className="card">
          <label>مصروف التنقل</label>
          <input
            type="number"
            name="transport"
            value={expenses.transport}
            onChange={handleChange}
          />
        </div>

        <div className="card">
          <label>مصروف المكياج</label>
          <input
            type="number"
            name="makeup"
            value={expenses.makeup}
            onChange={handleChange}
          />
        </div>

        <div className="card">
          <label>مصروف الغذاء</label>
          <input
            type="number"
            name="food"
            value={expenses.food}
            onChange={handleChange}
          />
        </div>

        <div className="card">
          <label>مصروف العلاج</label>
          <input
            type="number"
            name="medical"
            value={expenses.medical}
            onChange={handleChange}
          />
        </div>

        <div className="result">
          <p>المصروف الأسبوعي</p>
          <h2>${weeklyTotal}</h2>

          <p>المصروف الشهري</p>
          <h3>${monthlyTotal}</h3>

          {weeklyTotal > 50 && (
            <div className="warning">⚠️ المصروف ارتفع، حاولي الاقتصاد</div>
          )}
        </div>
      </div>
    </div>
  );
}
