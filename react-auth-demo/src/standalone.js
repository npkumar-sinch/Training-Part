import React, { useEffect, useState } from "https://esm.sh/react@18.3.1";
import { createRoot } from "https://esm.sh/react-dom@18.3.1/client";
import htm from "https://esm.sh/htm@3.1.1";

const html = htm.bind(React.createElement);

const STORAGE_KEYS = {
  users: "react-auth-demo-users",
  session: "react-auth-demo-session",
};

const seedUsers = [
  {
    id: "demo-user",
    name: "Demo User",
    email: "demo@example.com",
    password: "password123",
    plan: "Starter",
    team: "Product Design",
    joined: "April 2026",
  },
];

const createDefaultLoginForm = () => ({
  email: seedUsers[0].email,
  password: seedUsers[0].password,
});

const createDefaultSignupForm = () => ({
  name: "",
  email: "",
  password: "",
  company: "",
});

function generateId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }

  return `user-${Date.now()}`;
}

function getStoredUsers() {
  try {
    const savedUsers = window.localStorage.getItem(STORAGE_KEYS.users);
    return savedUsers ? JSON.parse(savedUsers) : seedUsers;
  } catch {
    return seedUsers;
  }
}

function getStoredSessionEmail() {
  try {
    return window.localStorage.getItem(STORAGE_KEYS.session) ?? "";
  } catch {
    return "";
  }
}

function App() {
  const [users, setUsers] = useState(getStoredUsers);
  const [mode, setMode] = useState("login");
  const [loginForm, setLoginForm] = useState(createDefaultLoginForm);
  const [signupForm, setSignupForm] = useState(createDefaultSignupForm);
  const [notice, setNotice] = useState({
    type: "info",
    text: "Use the demo account or create your own local test user.",
  });
  const [currentUser, setCurrentUser] = useState(() => {
    const storedUsers = getStoredUsers();
    const sessionEmail = getStoredSessionEmail();
    return storedUsers.find((user) => user.email === sessionEmail) ?? null;
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(users));
    } catch {
      // Ignore storage failures so the UI remains testable.
    }
  }, [users]);

  useEffect(() => {
    if (currentUser) {
      try {
        window.localStorage.setItem(STORAGE_KEYS.session, currentUser.email);
      } catch {
        // Ignore storage failures so the session remains non-blocking.
      }
      setMode("dashboard");
      return;
    }

    try {
      window.localStorage.removeItem(STORAGE_KEYS.session);
    } catch {
      // Ignore storage failures so logout still completes in memory.
    }
  }, [currentUser]);

  function handleLoginChange(event) {
    const { name, value } = event.target;
    setLoginForm((previous) => ({ ...previous, [name]: value }));
  }

  function handleSignupChange(event) {
    const { name, value } = event.target;
    setSignupForm((previous) => ({ ...previous, [name]: value }));
  }

  function handleLoginSubmit(event) {
    event.preventDefault();

    const matchingUser = users.find(
      (user) =>
        user.email.toLowerCase() === loginForm.email.trim().toLowerCase() &&
        user.password === loginForm.password
    );

    if (!matchingUser) {
      setNotice({
        type: "error",
        text: "That email and password combination does not match any local test user.",
      });
      return;
    }

    setCurrentUser(matchingUser);
    setNotice({
      type: "success",
      text: `Welcome back, ${matchingUser.name}. You are now viewing the static dashboard.`,
    });
  }

  function handleSignupSubmit(event) {
    event.preventDefault();

    if (
      !signupForm.name.trim() ||
      !signupForm.email.trim() ||
      !signupForm.password.trim()
    ) {
      setNotice({
        type: "error",
        text: "Name, email, and password are required to create a local test account.",
      });
      return;
    }

    if (signupForm.password.trim().length < 6) {
      setNotice({
        type: "error",
        text: "Choose a password with at least 6 characters.",
      });
      return;
    }

    const emailExists = users.some(
      (user) => user.email.toLowerCase() === signupForm.email.trim().toLowerCase()
    );

    if (emailExists) {
      setNotice({
        type: "error",
        text: "That email is already in the local demo list. Try logging in instead.",
      });
      setMode("login");
      setLoginForm((previous) => ({
        ...previous,
        email: signupForm.email.trim(),
      }));
      return;
    }

    const newUser = {
      id: generateId(),
      name: signupForm.name.trim(),
      email: signupForm.email.trim(),
      password: signupForm.password.trim(),
      plan: "Starter",
      team: signupForm.company.trim() || "Independent Tester",
      joined: new Date().toLocaleString("en-US", {
        month: "long",
        year: "numeric",
      }),
    };

    setUsers((previous) => [...previous, newUser]);
    setCurrentUser(newUser);
    setSignupForm(createDefaultSignupForm());
    setNotice({
      type: "success",
      text: "Account created locally. You can use this same email and password next time on this browser.",
    });
  }

  function handleUseDemoAccount() {
    setLoginForm(createDefaultLoginForm());
    setNotice({
      type: "info",
      text: "The demo credentials are filled in for you. Submit the form to continue.",
    });
    setMode("login");
  }

  function handleLogout() {
    setCurrentUser(null);
    setMode("login");
    setLoginForm(createDefaultLoginForm());
    setNotice({
      type: "info",
      text: "You have signed out of the static dashboard.",
    });
  }

  return html`
    <div className="app-shell">
      <div className="ambient ambient-one"></div>
      <div className="ambient ambient-two"></div>

      <main className="frame">
        <section className="intro-panel">
          <p className="eyebrow">React Demo UI</p>
          <h1>Static login, signup, and dashboard flows for quick testing.</h1>
          <p className="intro-copy">
            This app keeps everything in the browser with local storage only. No
            backend, no API calls, and no real authentication.
          </p>

          <div className="demo-card">
            <div>
              <p className="card-label">Demo login</p>
              <strong>demo@example.com</strong>
            </div>
            <div>
              <p className="card-label">Password</p>
              <strong>password123</strong>
            </div>
          </div>

          <div className="feature-list">
            <span>Local test users</span>
            <span>Responsive layout</span>
            <span>Dashboard cards</span>
            <span>No backend required</span>
          </div>
        </section>

        <section className="surface">
          <div className="surface-header">
            <div>
              <p className="section-tag">
                ${currentUser ? "Dashboard" : "Authentication"}
              </p>
              <h2>
                ${
                  currentUser
                    ? `Welcome, ${currentUser.name}`
                    : mode === "login"
                      ? "Sign in to continue"
                      : "Create a local account"
                }
              </h2>
            </div>

            ${
              !currentUser
                ? html`
                    <button
                      type="button"
                      className="ghost-button"
                      onClick=${handleUseDemoAccount}
                    >
                      Use demo user
                    </button>
                  `
                : html`
                    <button
                      type="button"
                      className="ghost-button"
                      onClick=${handleLogout}
                    >
                      Log out
                    </button>
                  `
            }
          </div>

          <div className=${`notice notice--${notice.type}`}>${notice.text}</div>

          ${
            !currentUser
              ? html`
                  <div className="switcher">
                    <button
                      type="button"
                      className=${mode === "login" ? "switcher-active" : ""}
                      onClick=${() => setMode("login")}
                    >
                      Login
                    </button>
                    <button
                      type="button"
                      className=${mode === "signup" ? "switcher-active" : ""}
                      onClick=${() => setMode("signup")}
                    >
                      Signup
                    </button>
                  </div>

                  ${
                    mode === "login"
                      ? html`
                          <form className="auth-form" onSubmit=${handleLoginSubmit}>
                            <label>
                              Email
                              <input
                                type="email"
                                name="email"
                                value=${loginForm.email}
                                onChange=${handleLoginChange}
                                placeholder="Enter your email"
                              />
                            </label>

                            <label>
                              Password
                              <input
                                type="password"
                                name="password"
                                value=${loginForm.password}
                                onChange=${handleLoginChange}
                                placeholder="Enter your password"
                              />
                            </label>

                            <button type="submit" className="primary-button">
                              Login
                            </button>
                          </form>
                        `
                      : html`
                          <form className="auth-form" onSubmit=${handleSignupSubmit}>
                            <label>
                              Full name
                              <input
                                type="text"
                                name="name"
                                value=${signupForm.name}
                                onChange=${handleSignupChange}
                                placeholder="Your name"
                              />
                            </label>

                            <label>
                              Email
                              <input
                                type="email"
                                name="email"
                                value=${signupForm.email}
                                onChange=${handleSignupChange}
                                placeholder="name@example.com"
                              />
                            </label>

                            <label>
                              Password
                              <input
                                type="password"
                                name="password"
                                value=${signupForm.password}
                                onChange=${handleSignupChange}
                                placeholder="Minimum 6 characters"
                              />
                            </label>

                            <label>
                              Company or team
                              <input
                                type="text"
                                name="company"
                                value=${signupForm.company}
                                onChange=${handleSignupChange}
                                placeholder="Optional"
                              />
                            </label>

                            <button type="submit" className="primary-button">
                              Create account
                            </button>
                          </form>
                        `
                  }
                `
              : html`
                  <div className="dashboard">
                    <div className="stats-grid">
                      <article className="stat-card">
                        <p>Active projects</p>
                        <strong>04</strong>
                        <span>Two in review and two in progress.</span>
                      </article>
                      <article className="stat-card">
                        <p>Tasks due</p>
                        <strong>07</strong>
                        <span>Next reminder is scheduled for 2:30 PM.</span>
                      </article>
                      <article className="stat-card">
                        <p>Current plan</p>
                        <strong>${currentUser.plan}</strong>
                        <span>Local demo plan for UI testing.</span>
                      </article>
                      <article className="stat-card">
                        <p>Team space</p>
                        <strong>${currentUser.team}</strong>
                        <span>Stored in browser state only.</span>
                      </article>
                    </div>

                    <div className="dashboard-grid">
                      <section className="panel-card">
                        <div className="panel-heading">
                          <h3>Recent activity</h3>
                          <span>Today</span>
                        </div>
                        <ul className="activity-list">
                          <li>
                            <strong>Dashboard access granted</strong>
                            <span>Static session started successfully.</span>
                          </li>
                          <li>
                            <strong>Design review prepared</strong>
                            <span>Three new mock notes were attached.</span>
                          </li>
                          <li>
                            <strong>Signup test completed</strong>
                            <span>User data persists in local storage.</span>
                          </li>
                        </ul>
                      </section>

                      <section className="panel-card">
                        <div className="panel-heading">
                          <h3>Account snapshot</h3>
                          <span>Local only</span>
                        </div>
                        <dl className="profile-grid">
                          <div>
                            <dt>Name</dt>
                            <dd>${currentUser.name}</dd>
                          </div>
                          <div>
                            <dt>Email</dt>
                            <dd>${currentUser.email}</dd>
                          </div>
                          <div>
                            <dt>Joined</dt>
                            <dd>${currentUser.joined}</dd>
                          </div>
                          <div>
                            <dt>Workspace</dt>
                            <dd>${currentUser.team}</dd>
                          </div>
                        </dl>
                      </section>
                    </div>
                  </div>
                `
          }
        </section>
      </main>
    </div>
  `;
}

createRoot(document.getElementById("root")).render(html`<${App} />`);
