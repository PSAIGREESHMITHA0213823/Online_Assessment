import { Outlet } from "react-router-dom";
// ... (Import your socket and WebRTC logic here)

const ProctoringLayout = () => {
  const [activeStudents, setActiveStudents] = useState([]);
  const pcsRef = useRef({});

  useEffect(() => {
    // 🔥 Your existing socket.on("student-offer") and logic goes here
    // This will now stay RUNNING even when you change pages
  }, []);

  return (
    <div className="admin-pro-wrapper">
      <Navbar />
      <div className="admin-grid-layout">
        <aside className="management-sidebar">
          <h3>Control Panel</h3>
          <Link to="/admin/dashboard" className="pro-btn">Main Feed</Link>
          <Link to="/admin/create-test" className="pro-btn">Create Test</Link>
          <Link to="/admin/assign-test" className="pro-btn">Assign Test</Link>
        </aside>

        <main className="proctoring-main">
          {/* This renders the actual page (Create Test, etc.) */}
          <Outlet context={{ activeStudents }} /> 
          
          {/* Keep webcams visible at the bottom or in a hidden background div */}
          <div className="background-webcams">
             {activeStudents.map(s => <ProctorVideo key={s.id} student={s} />)}
          </div>
        </main>
      </div>
    </div>
  );
};
