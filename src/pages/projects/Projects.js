import { useState, useEffect, useMemo, useRef } from "react";
import { Link } from "react-router-dom";
import MaterialReactTable from 'material-react-table';
import { Typography, Breadcrumbs } from '@mui/material';
import dayjs from 'dayjs';
import { useFullPageLoader } from "../../hooks/useFullPageLoader";
import ProjectCreate from "./ProjectCreate";
import useAuth from "../../hooks/useAuth";
// import { get } from "../../utils/httpHelper";
import getProjects from "../../assets/data/project/projects.json";

const Projects = () => {
  const { myPermissions } = useAuth();
  const [projects, setProjects] = useState([]);
  const [projectsCount, setProjectsCount] = useState({});
  const [filteredProjects, setFilteredProjects] = useState([]);
  const [modalIsOpen, setModalIsOpen] = useState(false);
  const [viewStatus, setViewStatus] = useState("All");
  const [loader, showLoader, hideLoader] = useFullPageLoader();
  const windowWidth = useRef(window.innerWidth);

  useEffect(() => {
    let timer;
    (async () => {
      document.title = "Projects";
      showLoader();
      // const res = await get("/api/Project/getAll");
      setProjects(getProjects.data);
      timer = setTimeout(() => {
        hideLoader();
      }, 2000);
    })();

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useMemo(() => {
    switch (viewStatus) {
      case 'All':
        setFilteredProjects(projects.filter(
          project => project.stage !== 'Declined'
        ))
        break;
      case 'Not_Started':
        setFilteredProjects(projects.filter(
          project => project.stage === 'Not_Started'
        ))
        break;
      case 'In_Service':
        setFilteredProjects(projects.filter(
          project => project.stage === 'In_Service'
        ))
        break;
      case 'Installation':
        setFilteredProjects(projects.filter(
          project => project.stage === 'Installation'
        ))
        break;
      case 'Construction':
        setFilteredProjects(projects.filter(
          project => project.stage === 'Construction'
        ))
        break;
      case 'Design':
        setFilteredProjects(projects.filter(
          project => project.stage === 'Design'
        ))
        break;
      case 'Active_Occupancy':
        setFilteredProjects(projects.filter(
          project => project.stage === 'Active_Occupancy'
        ))
        break;
      case 'On_Hold':
        setFilteredProjects(projects.filter(
          project => project.stage === 'On_Hold'
        ))
        break;
      case 'Service_Canceled':
        setFilteredProjects(projects.filter(
          project => project.stage === 'Service_Canceled'
        ))
        break;
      case 'Declined':
        setFilteredProjects(projects.filter(
          project => project.stage === 'Declined'
        ))
        break;
      default:
        setFilteredProjects(projects)
    }

    setProjectsCount({
      All: projects?.filter(project => project.stage !== 'Declined').length,
      Not_Started: projects?.filter(project => project.stage === 'Not_Started').length,
      In_Service: projects?.filter(project => project.stage === 'In_Service').length,
      Installation: projects?.filter(project => project.stage === 'Installation').length,
      Construction: projects?.filter(project => project.stage === 'Construction').length,
      Design: projects?.filter(project => project.stage === 'Design').length,
      Active_Occupancy: projects?.filter(project => project.stage === 'Active_Occupancy').length,
      On_Hold: projects?.filter(project => project.stage === 'On_Hold').length,
      Service_Canceled: projects?.filter(project => project.stage === 'Service_Canceled').length,
      Declined: projects?.filter(project => project.stage === 'Declined').length
    })
  }, [projects, viewStatus]);

  const columns = useMemo(
    () => [
      {
        accessorKey: 'projectNumber',
        header: 'PROJECT NO',
        enableClickToCopy: true,
        Cell: ({ cell, row }) => (
          <div className="d-flex justify-content-start align-items-center">
            <div
              className="d-flex justify-content-center align-items-center rounded-circle mr-2"
              style={{ fontSize: '20px', fontWeight: 'bold', color: 'green', backgroundColor: 'lightCyan', width: '30px' }}
            >
              {row?.original?.communityName?.charAt(0)?.toUpperCase()}
            </div>
            <div>{cell.getValue()}</div>
          </div>
        )
      },
      {
        accessorKey: 'communityName',
        header: 'COMMUNITY NAME',
        Cell: ({ cell, row }) => (
          <Link
            to={`/pm/project/${row?.original?.guid}/show`}
          >
            {cell.getValue()}
          </Link>
        )
      },
      {
        accessorKey: 'client.name',
        header: 'CLIENT'
      },
      {
        accessorKey: 'telco.name',
        header: 'TELCO'
      },
      {
        accessorKey: 'projectInformation.propSignDate',
        header: 'PROPOSAL SIGN DATE',
        Cell: ({ cell }) => (cell.getValue() ? dayjs(cell.getValue()).format('DD-MMM-YYYY') : <b>NOT SIGNED</b>)
      },
      {
        accessorKey: 'projectInformation.firstOccupancyDate',
        header: 'FIRST OCCUPANCY',
        Cell: ({ cell }) => (cell.getValue() && dayjs(cell.getValue()).format('DD-MMM-YYYY'))
      },
      {
        accessorKey: 'stage',
        header: 'STAGE',
        Cell: ({ cell }) => (cell.getValue().replace("_", " "))
      }
    ], []);

  return (
    <div>

      {loader}

      <Breadcrumbs
        aria-label="breadcrumb"
        sx={{
          color: 'black',
          backgroundColor: '#d1e0e0',
          height: '36px',
          padding: '8px'
        }}
      >
        <Link
          to="/"
          style={{ color: 'black', fontWeight: 'bold' }}
        >
          Home
        </Link>
        <Typography
          sx={{ color: 'black' }}
        >
          Project List
        </Typography>
      </Breadcrumbs>

      <div className="text-right my-2">
        <button
          onClick={() => setModalIsOpen(true)}
          className="btn btn-sm btn-primary"
          hidden={!myPermissions.some(i => i.name === "CreateProject")}
        >
          <i className="fas fa fa-plus"> </i> CREATE NEW
        </button>
      </div>

      <div
        className="row row-cols-10 mx-0 px-0 pb-2"
        style={{ cursor: 'pointer' }}
        hidden={!myPermissions.some(i => i.name === "ReadOwnProject") && !myPermissions.some(i => i.name === "ReadAllProject")}
      >

        <div
          onClick={() => { setViewStatus('All') }}
          className={`btn btn-sm btn-flat col font-sm ${viewStatus === 'All' ? 'btn-success' : 'btn-default text-info'}`}
        >
          Active ({projectsCount.All})
        </div>

        <div
          onClick={() => { setViewStatus('Not_Started') }}
          className={`btn btn-sm btn-flat col font-sm ${viewStatus === 'Not_Started' ? 'btn-success' : 'btn-default text-info'}`}
        >
          NOT STARTED ({projectsCount.Not_Started})
        </div>

        <div
          onClick={() => { setViewStatus('Design') }}
          className={`btn btn-sm btn-flat col font-sm ${viewStatus === 'Design' ? 'btn-success' : 'btn-default text-info'}`}
        >
          DESIGN ({projectsCount.Design})
        </div>

        <div
          onClick={() => { setViewStatus('Construction') }}
          className={`btn btn-sm btn-flat col font-sm ${viewStatus === 'Construction' ? 'btn-success' : 'btn-default text-info'}`}
        >
          CONSTRUCTION ({projectsCount.Construction})
        </div>

        <div
          onClick={() => { setViewStatus('Installation') }}
          className={`btn btn-sm btn-flat col font-sm ${viewStatus === 'Installation' ? 'btn-success' : 'btn-default text-info'}`}
        >
          INSTALLATION ({projectsCount.Installation})
        </div>

        <div
          onClick={() => { setViewStatus('Active_Occupancy') }}
          className={`btn btn-sm btn-flat col font-sm ${viewStatus === 'Active_Occupancy' ? 'btn-success' : 'btn-default text-info'}`}
        >
          ACTIVE OCCUPANCY ({projectsCount.Active_Occupancy})
        </div>

        <div
          onClick={() => { setViewStatus('In_Service') }}
          className={`btn btn-sm btn-flat col font-sm ${viewStatus === 'In_Service' ? 'btn-success' : 'btn-default text-info'}`}
        >
          IN SERVICE ({projectsCount.In_Service})
        </div>

        <div
          onClick={() => { setViewStatus('On_Hold') }}
          className={`btn btn-sm btn-flat col font-sm ${viewStatus === 'On_Hold' ? 'btn-success' : 'btn-default text-info'}`}
        >
          ON HOLD ({projectsCount.On_Hold})
        </div>

        <div
          onClick={() => { setViewStatus('Service_Canceled') }}
          className={`btn btn-sm btn-flat col font-sm ${viewStatus === 'Service_Canceled' ? 'btn-success' : 'btn-default text-info'}`}
        >
          SERVICE CANCELED ({projectsCount.Service_Canceled})
        </div>

        <div
          onClick={() => { setViewStatus('Declined') }}
          className={`btn btn-sm btn-flat col font-sm ${viewStatus === 'Declined' ? 'btn-success' : 'btn-default text-info'}`}
        >
          DECLINED ({projectsCount.Declined})
        </div>

      </div>

      {modalIsOpen &&
        <ProjectCreate
          modalIsOpen={modalIsOpen}
          setModalIsOpen={setModalIsOpen}
          projects={projects}
          setProjects={setProjects}
        />
      }

      {(myPermissions.some(i => i.name === "ReadOwnProject") || myPermissions.some(i => i.name === "ReadAllProject")) &&
        <MaterialReactTable
          columns={columns}
          data={filteredProjects}
          enableColumnFilterModes
          enableColumnOrdering
          enablePinning
          enableStickyHeader
          enableStickyFooter
          muiTableContainerProps={{ sx: { maxHeight: '725px' } }}
          getRowId={(row) => row.guid}
          enableColumnResizing
          columnResizeMode="onChange"
          defaultColumn={{
            size: windowWidth.current < 1200 ? 80 : windowWidth.current < 1536 ? 140 : 180
          }}
          muiTablePaginationProps={{
            rowsPerPageOptions: [10, 20, 50, 100]
          }}
          initialState={{
            density: 'compact',
            showColumnFilters: false,
            pagination: { pageSize: 100, pageIndex: 0 },
            sorting: [
              { id: 'projectInformation.firstOccupancyDate', desc: false }
            ]
          }}
        />}

    </div>
  );
};

export default Projects;
