import { useState } from "react";
import axios from "axios";
import "./App.css";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

import { Bar } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

function App() {
  const [name, setName] = useState("");
  const [distance, setDistance] = useState("");
  const [electricity, setElectricity] = useState("");
  const [result, setResult] = useState("");
  const [history, setHistory] = useState([]);
  const [search, setSearch] = useState("");

  const calculateCarbon = async () => {
    if (!name.trim()) {
      alert("Please enter your name");
      return;
    }

    if (distance === "" || Number(distance) < 0) {
      alert("Please enter a valid distance");
      return;
    }

    if (electricity === "" || Number(electricity) < 0) {
      alert("Please enter valid electricity consumption");
      return;
    }

    try {
      const response = await axios.post(
        "http://127.0.0.1:8000/activity",
        {
          name,
          distance: Number(distance),
          electricity: Number(electricity),
        }
      );

      setResult(response.data.carbon_emission);

      setName("");
      setDistance("");
      setElectricity("");
    } catch (error) {
      console.log(error);
      alert("Error while calculating carbon emission");
    }
  };

  const getHistory = async () => {
    try {
      const response = await axios.get(
        "http://127.0.0.1:8000/history"
      );
      const deleteRecord = async (name) => {
  try {
    await axios.delete(
      `http://127.0.0.1:8000/delete/${name}`
    );

    getHistory();
  } catch (error) {
    console.log(error);
  }
};

      setHistory(response.data);
    } catch (error) {
      console.log(error);
      alert("Failed to load history");
    }
  };

  const filteredHistory = history.filter((item) =>
    (item.name || "")
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const totalDistance = history.reduce(
    (sum, item) => sum + Number(item.distance || 0),
    0
  );

  const totalElectricity = history.reduce(
    (sum, item) => sum + Number(item.electricity || 0),
    0
  );

  const totalCarbon = history.reduce(
    (sum, item) => sum + Number(item.carbon_emission || 0),
    0
  );

  let ecoRating = "";

  if (result <= 5 && result !== "") {
    ecoRating = "🌱 Excellent";
  } else if (result <= 10 && result !== "") {
    ecoRating = "😊 Good";
  } else if (result > 10) {
    ecoRating = "🔥 High";
  }

  const chartData = {
    labels: history.map((item) => item.name || "Unknown"),
    datasets: [
      {
        label: "Carbon Emission",
        data: history.map((item) => item.carbon_emission),
        backgroundColor: "rgba(46, 125, 50, 0.7)",
      },
    ],
  };

  return (
    <div className="container">
      <h1>🌱 EcoTrack</h1>

      <input
        type="text"
        placeholder="Enter Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />

      <input
        type="number"
        placeholder="Distance Travelled"
        value={distance}
        onChange={(e) => setDistance(e.target.value)}
      />

      <input
        type="number"
        placeholder="Electricity Consumed"
        value={electricity}
        onChange={(e) => setElectricity(e.target.value)}
      />

      <div>
        <button onClick={calculateCarbon}>
          Calculate
        </button>

        <button onClick={getHistory}>
          Show History
        </button>
      </div>

      <div className="result">
        <h3>Carbon Emission: {result}</h3>

        {result !== "" && (
          <h3>Eco Rating: {ecoRating}</h3>
        )}
      </div>

      <div className="dashboard">
        <div className="card">
          <h3>Total Records</h3>
          <p>{history.length}</p>
        </div>

        <div className="card">
          <h3>Total Distance</h3>
          <p>{totalDistance}</p>
        </div>

        <div className="card">
          <h3>Total Electricity</h3>
          <p>{totalElectricity}</p>
        </div>

        <div className="card">
          <h3>Total Carbon</h3>
          <p>{totalCarbon.toFixed(2)}</p>
        </div>
      </div>

      <div className="chart-section">
        <h2>Carbon Emission Chart</h2>

        {history.length > 0 ? (
          <Bar data={chartData} />
        ) : (
          <p>Click Show History to load chart data</p>
        )}
      </div>

      <div className="history">
        <h2>History</h2>

        <input
          type="text"
          placeholder="Search by Name"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        {filteredHistory.length === 0 ? (
          <p>No records found</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Distance</th>
                <th>Electricity</th>
                <th>Carbon</th>
                <th>Date</th>
                <th>Action</th>
                
              
              </tr>
            </thead>

            <tbody>
              {filteredHistory.map((item, index) => (
                <tr key={index}>
                  <td>{item.name || "Unknown"}</td>
                  <td>{item.distance}</td>
                  <td>{item.electricity}</td>
                  <td>{item.carbon_emission}</td>
                  <td>{item.date || "N/A"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default App;