import { BrowserRouter, Routes, Route } from "react-router-dom";

import Landing from "./Pages/Landing";
import CreateFlipbook from "./Pages/CreateFlipbook";
import Login from "./Pages/Login";
import Register from "./Pages/Register";
import Dashboard from "./Pages/Dashboard";
import FlipbookViewer from "./Pages/FlipbookViewer";
import FlipbookEditor from "./Pages/FlipbookEditor";
import PublicFlipbook from "./Pages/PublicFlipbook";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />

        

        <Route index path="/login" element={<Login />} />

        <Route
          path="/register"
          element={<Register />}
        />


        <Route
          path="/dashboard"
          element={<Dashboard />}
        />

        <Route
          path="/create"
          element={<CreateFlipbook />}
        />

        <Route
          path="/flipbook/:id"
          element={<FlipbookViewer />}
        />


        <Route
          path="/flipbook/:id/edit"
          element={<FlipbookEditor />}
        />

        <Route
          path="/view/:id"
          element={<PublicFlipbook />}
        />
        <Route
          path="*"
          element={
            <div>
              <h1>404</h1>
              <p>Page not found.</p>
            </div>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;