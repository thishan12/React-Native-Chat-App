package controller;

import com.google.gson.Gson;
import com.google.gson.JsonObject;
import entity.Biometric_Status;
import entity.User;
import entity.User_Status;
import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.StandardCopyOption;
import java.util.Date;
import javax.servlet.ServletException;
import javax.servlet.annotation.MultipartConfig;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import javax.servlet.http.Part;
import model.HibernateUtil;
import model.Validations;
import org.hibernate.Criteria;
import org.hibernate.Session;
import org.hibernate.Transaction;
import org.hibernate.criterion.Restrictions;

@MultipartConfig
@WebServlet(name = "SignUp", urlPatterns = {"/SignUp"})
public class SignUp extends HttpServlet {

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        
        Gson gson = new Gson();
        JsonObject responseJson = new JsonObject();
        responseJson.addProperty("success", false);

        // Retrieve parameters
        String mobile = req.getParameter("mobile");
        String name = req.getParameter("name");
        String nickname = req.getParameter("nickname");
        String password = req.getParameter("password");
        String about = req.getParameter("about");
        String email = req.getParameter("email");
        String countryCode = req.getParameter("countrycode");
        Part avatarImage = req.getPart("image");
        
        System.out.println(mobile);
        // Validate inputs
        if (!Validations.isPasswordValid(password)) {
            responseJson.addProperty("message", "Password Requirements:\n"
                    + "Minimum length of 8 characters\n"
                    + "At least one lowercase letter\n"
                    + "At least one uppercase letter\n"
                    + "At least one digit\n"
                    + "At least one special character");
        } else if (!Validations.isMobileNumberValid(countryCode + mobile)) {
            responseJson.addProperty("message", "Invalid Mobile Number");
        } else {
            Session session = null;
            Transaction transaction = null;
            try {
                session = HibernateUtil.getSessionFactory().openSession();
                transaction = session.beginTransaction();

                Criteria criteria = session.createCriteria(User.class);
                criteria.add(Restrictions.eq("mobile", mobile));

                if (!criteria.list().isEmpty()) {
                    responseJson.addProperty("message", "Mobile number already exists.");
                } else {
                    User user = new User();
                    user.setMobile(mobile);
                    user.setName(name);
                    user.setNickname(nickname);
                    user.setAbout(about);
                    user.setEmail(email);
                    user.setCountrycode(countryCode);
                    user.setPassword(password);
                    user.setRegistered_date_time(new Date());

                    Biometric_Status biometricStatus = (Biometric_Status) session.get(Biometric_Status.class, 2);
                    User_Status userStatus = (User_Status) session.get(User_Status.class, 2);

                    user.setBiometric_status(biometricStatus);
                    user.setUser_status(userStatus);

                    session.save(user);

                    if (avatarImage != null && avatarImage.getSize() > 0) {
                        String serverPath = req.getServletContext().getRealPath("");
                        String avatarDir = serverPath + File.separator + "AvatarImages";
                        File directory = new File(avatarDir);
                        if (!directory.exists()) {
                            directory.mkdirs();
                        }
                        String avatarImagePath = avatarDir + File.separator + mobile + ".png";
                        File avatarFile = new File(avatarImagePath);
                        Files.copy(avatarImage.getInputStream(), avatarFile.toPath(), StandardCopyOption.REPLACE_EXISTING);
                    }

                    transaction.commit();
                    responseJson.addProperty("success", true);
                    responseJson.addProperty("message", "Success.");
                    responseJson.add("user", gson.toJsonTree(user));
                }
            } catch (Exception e) {
                if (transaction != null) {
                    transaction.rollback(); // Rollback transaction on error
                }
                responseJson.addProperty("message", "Error occurred: " + e.getMessage());
                e.printStackTrace(); // Log error stack trace for debugging
            } finally {
                if (session != null) {
                    session.close(); // Ensure session is closed
                }
            }
        }

        // Send JSON response
        resp.setContentType("application/json");
        resp.getWriter().write(gson.toJson(responseJson));
    }
}
