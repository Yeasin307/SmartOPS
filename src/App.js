import { Routes, Route } from "react-router-dom";
import { MsalProvider, AuthenticatedTemplate, UnauthenticatedTemplate } from "@azure/msal-react";
import { Alert, Snackbar } from "@mui/material";
import { ToastContainer } from "react-toastify";
import ReactHtmlParser from 'react-html-parser';
import AppInit from "./AppInit";
import Login from "./pages/Login";
import DrawerMenu from "./components/DrawerMenu";
import Dashboard from "./pages/Dashboard";
import Projects from "./pages/projects/Projects";
import ProjectDetails from "./pages/projects/ProjectDetails";
import ProjectTypes from "./pages/project-types/ProjectTypes";
import TasksSettings from "./pages/tasks-settings/TasksSettings";
import TasksSLA from "./pages/tasks-sla/TasksSLA";
import Integrations from './pages/integrations/Integrations';
import Hardware from './pages/hardware/Hardware';
import Companies from "./pages/companies/Companies";
import CompanyTypes from "./pages/companies/CompanyTypes";
import Contacts from "./pages/contacts/Contacts";
import Users from "./pages/users/Users";
import Roles from "./pages/roles/Roles";
import MSLoop from "./pages/ms-loop/MSLoop";
import NotFound from "./pages/NotFound";
import useAuth from "./hooks/useAuth";
import "react-toastify/dist/ReactToastify.css";
import "react-dual-listbox/lib/react-dual-listbox.css";
import "./App.css";

const App = ({ msalInstance }) => {
  const { alert, setAlert, alertMessage, severity, color } = useAuth();

  return (
    <MsalProvider instance={msalInstance}>

      <AppInit />

      <UnauthenticatedTemplate>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/login" element={<Login />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </UnauthenticatedTemplate>

      < AuthenticatedTemplate>
        <Routes>
          <Route path="/" element={<DrawerMenu />}>
            <Route index element={<Dashboard />} />
            <Route path="/pm/project/list" element={<Projects />} />
            <Route path="/pm/project/:guid/show" element={<ProjectDetails />} />
            <Route path="/pm/project/types" element={<ProjectTypes />} />
            <Route path="/pm/task/admin/list" element={<TasksSettings />} />
            <Route path="/pm/task/sla/list" element={<TasksSLA />} />
            <Route path="/pm/features/integrations" element={<Integrations />} />
            <Route path="/pm/features/hardware" element={<Hardware />} />
            <Route path="/crm/companies" element={<Companies />} />
            <Route path="/crm/company/types" element={<CompanyTypes />} />
            <Route path="/crm/contacts/list" element={<Contacts />} />
            <Route path="/foundation/users" element={<Users />} />
            <Route path="/foundation/roles" element={<Roles />} />
            <Route path="/foundation/msloop" element={<MSLoop />} />
          </Route>
          <Route path="/login" element={<Login />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </AuthenticatedTemplate>

      <ToastContainer
        position="bottom-right"
        autoClose={5000}
        hideProgressBar
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />

      <Snackbar
        open={alert}
        onClose={() => setAlert(false)}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right'
        }}
        autoHideDuration={10000}
      >
        <Alert
          onClose={() => setAlert(false)}
          severity={severity}
          color={color}
        >
          {ReactHtmlParser(alertMessage)}
        </Alert>
      </Snackbar>

    </MsalProvider>
  );
};

export default App;