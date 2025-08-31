import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { PublicRoute } from './Components/publicroute.component';
import { LoginComponent } from './Components/login.component';
import { SignupComponent } from './Components/signup.components';
import { ProtectedRoute } from './Components/protectedroute.component';
import { PostListComponent } from './Components/postlist.component';
import { UserPostListComponent } from './Components/userposts.component';

export const AppRouter: React.FC = () => {
    return (
        <BrowserRouter>
            <Routes>
                <Route
                    path="/login"
                    element={
                        <PublicRoute>
                            <LoginComponent />
                        </PublicRoute>
                    }
                />
                <Route
                    path="/signup"
                    element={
                        <PublicRoute>
                            <SignupComponent />
                        </PublicRoute>
                    }
                />
                <Route
                    path="/posts"
                    element={
                        <ProtectedRoute>
                            <PostListComponent />
                        </ProtectedRoute>
                    }
                />
                <Route 
                    path="/posts/:userId"
                    element = {
                        <ProtectedRoute>
                            <UserPostListComponent />
                        </ProtectedRoute>
                    }
                />




            </Routes>
        </BrowserRouter>
    );
};

export default AppRouter;