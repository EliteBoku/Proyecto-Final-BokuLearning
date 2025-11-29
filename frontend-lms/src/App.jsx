import Home from "./pages/Home.jsx";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Courses from "./pages/Courses.jsx";
import Dashboard from "./pages/Admin/Dashboard.jsx";
import ProtectedRoute from "./Components/ProtectedRoute.jsx";
import CoursesAdmin from "./pages/Admin/CoursesAdmin.jsx";
import EditCourse from "./pages/Admin/EditCourse.jsx";
import UpdateLecture from "./pages/Admin/UpdateLecture.jsx";
import { CreateLecture } from "./pages/Admin/CreateLecture.jsx";
import ViewCourseLessons from "./pages/ViewCourseLessons/ViewCourseLessons.jsx";
import CreateCourse from "./pages/Admin/CreateCourse.jsx";
import Course from "./pages/Course/Course.jsx";
import Account from "./pages/MyAccount/Account.jsx";
import Mylearning from "./pages/MyAccount/Mylearning.jsx";

function App() {
  return (
    <>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" Component={Login}></Route>
          <Route path="/register" Component={Register}></Route>
          <Route path="/account" Component={Account}></Route>
          <Route path="/courses" Component={Courses}></Route>
          <Route path="/mylearning" Component={Mylearning} />
          <Route
            path="/courses/:courseId"
            element={
              <ProtectedRoute>
                <Course />
              </ProtectedRoute>
            }
          />
          <Route
            path="/courses/:courseId/lessons/:lectureId"
            element={
              <ProtectedRoute>
                <ViewCourseLessons />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/courses-admin"
            element={
              <ProtectedRoute>
                <CoursesAdmin />
              </ProtectedRoute>
            }
          />
          <Route
            path="/create-course"
            element={
              <ProtectedRoute>
                <CreateCourse />
              </ProtectedRoute>
            }
          />
          <Route
            path="/courses/:id/lessons"
            element={
              <ProtectedRoute>
                <CreateLecture />
              </ProtectedRoute>
            }
          />
          <Route
            path="/courses/:id/edit"
            element={
              <ProtectedRoute>
                <EditCourse />
              </ProtectedRoute>
            }
          />
          <Route
            path="/courses/:courseId/lessons/:lectureId/edit"
            element={
              <ProtectedRoute>
                <UpdateLecture />
              </ProtectedRoute>
            }
          />
        </Routes>
      </BrowserRouter>
    </>
  );
}

export default App;
