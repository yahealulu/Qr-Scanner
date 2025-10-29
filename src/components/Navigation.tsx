import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

const Navigation = () => {
  return (
    <div className="flex gap-2 p-4">
      <Button variant="outline" asChild>
        <Link to="/qr">Home</Link>
      </Button>
      <Button variant="outline" asChild>
        <Link to="/qr/login">Login</Link>
      </Button>
    </div>
  );
};

export default Navigation;