import { AuthService } from "../Services/auth.service";
import { useAuth } from "../Context/auth.context";
import { useNavigate } from "react-router";

export const NavBar = () => {
    const navigate = useNavigate()
    const { isAuthenticated } = useAuth();
    const handleLogout = async () => {
        await AuthService.logout();
        navigate('/login')

    };

    return (
        <nav className="bg-dark-400">
            <div className="max-w-7xl mx-auto">
                <div className="flex items-center justify-between h-16">
                    <div className="flex items-center">
                        <span className="text-light-100 text-xl font-bold">Posts & Auth</span>
                    </div>
                    <div className="flex space-x-4">
                        <a
                            href="/posts"
                            className="px-3 py-2 rounded-md  text-light-100 hover:bg-dark-300"
                        >
                            Posts
                        </a>
                        {isAuthenticated ? (
                            <button className="px-3 py-2 bg-brown rounded-md text-light-100 cursor-pointer hover:bg-brown/80"
                                onClick={handleLogout}
                            >Logout</button>) :
                            <a type='button' href="/login" className="px-3 py-2 bg-brown rounded-md text-light-100 cursor-pointer hover:bg-brown/80"
                            >Login</a>}
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default NavBar;