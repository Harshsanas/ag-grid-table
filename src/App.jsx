import React from "react";
import employee from '../assessment_data.json'

function App() {
  const employeeData = employee.employees;
  console.log(employeeData, "employee");
  return (
    <div className="text-center">
      <h1 className="text-3xl">HELLO WORLD!!!</h1>
    </div>
  );
}

export default App;
