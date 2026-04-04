import React, { useState } from "react";
import axios from "axios";

const API = "http://localhost:3000";

export default function App() {
  const [jwt, setJwt] = useState("");
  const [token, setToken] = useState("");
  const [orderId, setOrderId] = useState("");
  const [loading, setLoading] = useState("");
  const [page, setPage] = useState("login");

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");

  // ================= REGISTER =================
  const register = async () => {
    if (!username || !password || !email || !mobileNumber)
      return alert("❌ All fields are required");

    try {
      setLoading("Registering...");
      await axios.post(`${API}/register`, {
        username,
        password,
        email,
        mobileNumber,
      });
      alert("✅ Registered successfully! Please login.");
      setPage("login");
    } catch (err) {
      alert("❌ " + (err.response?.data || "Registration failed"));
    } finally {
      setLoading("");
    }
  };

  // ================= LOGIN =================
  const login = async () => {
    if (!username || !password) return alert("❌ Enter username and password");

    try {
      setLoading("Logging in...");
      const res = await axios.post(`${API}/login`, { username, password });
      setJwt(res.data.jwtToken);
      alert("✅ Login success");
    } catch (err) {
      alert("❌ " + (err.response?.data || "Login failed"));
    } finally {
      setLoading("");
    }
  };

  // ================= UPLOAD =================
  const upload = async () => {
    if (!jwt) return alert("❌ Please login first");

    const input = document.getElementById("fileInput");

    if (!input.files.length) return alert("❌ Please select files first");

    try {
      setLoading("Uploading...");

      const formData = new FormData();
      for (let file of input.files) {
        formData.append("files", file);
      }

      const res = await axios.post(`${API}/upload`, formData, {
        headers: {
          Authorization: `Bearer ${jwt}`,
          "Content-Type": "multipart/form-data",
        },
      });

      alert(
        "✅ Uploaded!\nFiles: " +
          input.files.length +
          "\nTotal pages: " +
          res.data.totalPages
      );
    } catch (err) {
      alert("❌ " + (err.response?.data || "Upload failed"));
    } finally {
      setLoading("");
    }
  };

  // ================= CREATE ORDER =================
  const createOrder = async () => {
    if (!jwt) return alert("❌ Please login first");

    try {
      setLoading("Creating order...");
      const res = await axios.post(
        `${API}/create-order`,
        {},
        { headers: { Authorization: `Bearer ${jwt}` } }
      );

      const { paymentSessionId, orderId } = res.data;

      if (!paymentSessionId) {
        alert("❌ Payment session missing");
        return;
      }

      setOrderId(orderId);
      startPayment(paymentSessionId, orderId);
    } catch (err) {
      alert("❌ " + (err.response?.data || "Order creation failed"));
    } finally {
      setLoading("");
    }
  };

  // ================= PAYMENT =================
  const startPayment = (sessionId, oid) => {
    if (!window.Cashfree) {
      alert("❌ Cashfree SDK not loaded");
      return;
    }

    const cashfree = window.Cashfree({ mode: "sandbox" });

    cashfree
      .checkout({
        paymentSessionId: sessionId,
        redirectTarget: "_modal",
      })
      .then((result) => {
        if (result.error) {
          alert("❌ Payment failed: " + result.error.message);
        } else {
          verify(oid);
        }
      })
      .catch(() => alert("❌ Payment error"));
  };

  // ================= VERIFY =================
  const verify = async (oid) => {
    try {
      setLoading("Verifying payment...");
      const res = await axios.post(
        `${API}/verify`,
        { orderId: oid },
        { headers: { Authorization: `Bearer ${jwt}` } }
      );

      if (res.data.success) {
        setToken(res.data.token);
        alert("✅ Payment verified!\nToken: " + res.data.token);
      } else {
        alert("❌ Payment not completed");
      }
    } catch {
      alert("❌ Verification failed");
    } finally {
      setLoading("");
    }
  };

  // ================= PRINT =================
  const printFiles = async () => {
    if (!token) return alert("❌ Complete payment first");

    try {
      const res = await axios.get(`${API}/print/${token}`);
      alert("🖨 Files:\n" + res.data.map((f) => f.file_name).join("\n"));
    } catch (err) {
      alert("❌ " + (err.response?.data || "Print failed"));
    }
  };

  // ================= UI =================
  return (
    <div style={{ padding: 24, maxWidth: 420, margin: "auto", fontFamily: "sans-serif" }}>
      <h2>📄 Print App</h2>

      {loading && <p>⏳ {loading}</p>}

      {!jwt ? (
        <div>
          <h3>{page === "login" ? "Login" : "Register"}</h3>

          <input placeholder="Username" onChange={(e) => setUsername(e.target.value)} />
          <input type="password" placeholder="Password" onChange={(e) => setPassword(e.target.value)} />

          {page === "register" && (
            <>
              <input placeholder="Email" onChange={(e) => setEmail(e.target.value)} />
              <input placeholder="Mobile" onChange={(e) => setMobileNumber(e.target.value)} />
            </>
          )}

          {page === "login" ? (
            <>
              <button onClick={login}>Login</button>
              <p onClick={() => setPage("register")}>Register</p>
            </>
          ) : (
            <>
              <button onClick={register}>Register</button>
              <p onClick={() => setPage("login")}>Login</p>
            </>
          )}
        </div>
      ) : (
        <div>
          <p>✅ Logged in</p>
          <button onClick={() => setJwt("")}>Logout</button>

          <hr />

          <h3>Upload Files</h3>

          {/* ✅ ALL FILE TYPES ALLOWED */}
          <input type="file" id="fileInput" multiple />

          <br /><br />
          <button onClick={upload}>Upload</button>

          <hr />

          <h3>Payment</h3>
          <button onClick={createOrder}>Pay</button>

          <hr />

          <h3>Print</h3>
          {token && <p>Token: {token}</p>}
          <button onClick={printFiles}>Get Files</button>
        </div>
      )}
    </div>
  );
}