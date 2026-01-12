import { useState, useEffect, useMemo } from 'react';
import Moment from "react-moment";
import dayjs from 'dayjs';
import MaterialReactTable from 'material-react-table';
import { formatPhoneNumber } from 'react-phone-number-input';
import Loader from '../../assets/images/infinity.gif';
// import { get } from '../../utils/httpHelper';
import getCompany from '../../assets/data/company/company.json';
import getCompanyProjects from '../../assets/data/company/projects-by-company.json';

const CompanyView = ({ contentGuid }) => {
    const [loader, setLoader] = useState(true);
    const [company, setCompany] = useState({});
    const [companyProjects, setCompanyProjects] = useState([]);

    useEffect(() => {
        (async () => {
            setLoader(true);
            // const companyRes = await get(`/api/Company/${contentGuid}`);
            setCompany(getCompany.data);
            // const companyProjectsRes = await get(`/api/Company/${contentGuid}/GetCompanyProjects`);
            setCompanyProjects(getCompanyProjects.data);
            setLoader(false);
        })();
    }, [contentGuid]);

    const columns = useMemo(
        () => [
            {
                accessorKey: 'projectNumber',
                header: 'PROJECT NO',
                size: 120
            },
            {
                accessorKey: 'communityName',
                header: 'PROJECT NAME',
                size: 200,
                Cell: ({ cell, row }) => (
                    <a
                        href={`/pm/project/${row?.original?.projectId}/show`}
                        target='_blank'
                        rel="noreferrer"
                    >
                        {cell.getValue()}
                    </a>
                )
            },
            {
                accessorKey: 'stakeHolderType',
                header: 'STAKEHOLDER TYPE',
                size: 120
            },
            {
                accessorKey: 'constructionStartDate',
                header: 'CONSTRUCTION START',
                size: 120,
                Cell: ({ cell }) => (cell.getValue() && dayjs(cell.getValue()).format('DD-MMM-YYYY'))
            },
            {
                accessorKey: 'firstOccupancyDate',
                header: 'FIRST OCCUPANCY',
                size: 120,
                Cell: ({ cell }) => (cell.getValue() && dayjs(cell.getValue()).format('DD-MMM-YYYY'))
            }
        ], []);

    return (
        <>
            {loader ? <img src={Loader} className="center" alt="Loading..." />
                :
                <>
                    <table className="table borderless">
                        <tbody style={{ fontSize: '14px' }}>
                            <tr className='row'>
                                <td className='col-2' style={{ backgroundColor: "#f2f2f2" }}>
                                    <b>Name</b>
                                </td>
                                <td className='col-4'>{company.name}</td>
                                <td className='col-2' style={{ backgroundColor: "#f2f2f2" }}>
                                    <b>Company Type</b>
                                </td>
                                <td className='col-4'>{company?.companyType?.type}</td>
                            </tr>
                            <tr className='row'>
                                <td className='col-2' style={{ backgroundColor: "#f2f2f2" }}>
                                    <b>Code</b>
                                </td>
                                <td className='col-4'>{company.code}</td>
                                <td className='col-2' style={{ backgroundColor: "#f2f2f2" }}>
                                    <b>Phone</b>
                                </td>
                                <td className='col-4'>{formatPhoneNumber(company.phone)}</td>
                            </tr>
                            <tr className='row'>
                                <td className='col-2' style={{ backgroundColor: "#f2f2f2" }}>
                                    <b>Alternate Phone</b>
                                </td>
                                <td className='col-4'>{formatPhoneNumber(company.altPhone)}</td>
                                <td className='col-2' style={{ backgroundColor: "#f2f2f2" }}>
                                    <b>Email</b>
                                </td>
                                <td className='col-4'>{company.email}</td>
                            </tr>
                            <tr className='row'>
                                <td className='col-2' style={{ backgroundColor: "#f2f2f2" }}>
                                    <b>Full Address</b>
                                </td>
                                <td className='col-4'>{company?.address?.fullAddress}</td>
                                <td className='col-2' style={{ backgroundColor: "#f2f2f2" }}></td>
                                <td className='col-4'></td>
                            </tr>
                            <tr className='row'>
                                <td className='col-2' style={{ backgroundColor: "#f2f2f2" }}>
                                    <b>Created At</b>
                                </td>
                                <td className='col-4'> {company?.createdAt && <Moment format="DD MMM YYYY H:mm:ss">{company?.createdAt}</Moment>}</td>
                                <td className='col-2' style={{ backgroundColor: "#f2f2f2" }}>
                                    <b>Updated At</b>
                                </td>
                                <td className='col-4'>{company?.updatedAt && <Moment format="DD MMM YYYY H:mm:ss">{company?.updatedAt}</Moment>}</td>
                            </tr>

                            <tr className='row'>
                                <td className='col-2' style={{ backgroundColor: "#f2f2f2" }}>
                                    <b>Created By</b>
                                </td>
                                <td className='col-4'>{company?.createdByUser?.name}</td>
                                <td className='col-2' style={{ backgroundColor: "#f2f2f2" }}>
                                    <b>Updated By</b>
                                </td>
                                <td className='col-4'>{company?.updatedByUser?.name}</td>
                            </tr>
                        </tbody>
                    </table>

                    <div style={{ marginTop: '12px' }}>
                        {companyProjects?.length > 0 &&
                            <MaterialReactTable
                                columns={columns}
                                data={companyProjects}
                                enableColumnFilterModes
                                enableColumnOrdering
                                enablePinning
                                enableStickyHeader
                                enableStickyFooter
                                enableColumnResizing
                                columnResizeMode="onChange"
                                getRowId={(row) => row.guid}
                                muiTablePaginationProps={{
                                    rowsPerPageOptions: [5, 10, 20, 30]
                                }}
                                initialState={{
                                    density: 'compact',
                                    showColumnFilters: false,
                                    pagination: { pageSize: 5, pageIndex: 0 }
                                }}
                            />}

                        {companyProjects?.length < 1 &&
                            <div className="text-center text-gray my-3">
                                <span className="h3">{':('}</span>
                                <p className="font-italic">This company has no projects.</p>
                                <hr />
                            </div>}
                    </div>
                </>
            }
        </>
    )
}

export default CompanyView;