import React from "react";
import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import EmployeeDashboard from "./components/EmployeeDashboard";

function App() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-background via-background to-accent/5">
      <Navbar />
      <Routes>
        <Route
          path="/"
          element={
            <section className="mx-auto max-w-7xl px-4 py-8 md:px-6 md:py-12">
              <div className="mb-8 space-y-2">
                <h1 className="text-3xl font-bold tracking-tight text-foreground md:text-4xl">
                  Employee Workforce Overview
                </h1>
                <p className="text-base text-muted-foreground max-w-2xl">
                  Explore employee data with fast client-side filtering,
                  sorting, and grouping.
                </p>
              </div>
              <EmployeeDashboard />
            </section>
          }
        />
        <Route
          path="/team"
          element={
            <section className="mx-auto max-w-7xl px-4 py-8 md:px-6 md:py-12">
              <div className="mb-8 space-y-2">
                <h1 className="text-3xl font-bold tracking-tight text-foreground md:text-4xl">
                  Team Management
                </h1>
                <p className="text-base text-muted-foreground max-w-2xl">
                  Manage your team members and their roles.
                </p>
              </div>
            </section>
          }
        />
        <Route
          path="/reports"
          element={
            <section className="mx-auto max-w-7xl px-4 py-8 md:px-6 md:py-12">
              <div className="mb-8 space-y-2">
                <h1 className="text-3xl font-bold tracking-tight text-foreground md:text-4xl">
                  Reports & Analytics
                </h1>
                <p className="text-base text-muted-foreground max-w-2xl">
                  View detailed reports and analytics.
                </p>
              </div>
            </section>
          }
        />
      </Routes>
      <Footer />
    </main>
  );
}

export default App;
