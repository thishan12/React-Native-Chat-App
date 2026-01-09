package controller;

import com.google.gson.Gson;
import com.google.gson.JsonObject;
import entity.Biometric_Status;
import entity.Chat_Status;
import entity.User;
import entity.User_Status;
import java.io.File;
import java.io.IOException;
import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import model.HibernateUtil;
import org.hibernate.Session;
import org.hibernate.Transaction;

@WebServlet(name = "BioMetrics", urlPatterns = {"/BioMetrics"})
public class BioMetrics extends HttpServlet {

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        Gson gson = new Gson();
        JsonObject responseJson = new JsonObject();
        responseJson.addProperty("success", false);

        Session session = null;
        Transaction tx = null;

        try {
            session = HibernateUtil.getSessionFactory().openSession();
            tx = session.beginTransaction();

            String id = req.getParameter("Id");
            User user = (User) session.get(User.class, Integer.parseInt(id));

            if (user != null) {
                Biometric_Status biometricStatus = (Biometric_Status) session.get(Biometric_Status.class, 1);
                
                if (biometricStatus != null) {
                    user.setBiometric_status(biometricStatus);
                    session.update(user);
                    tx.commit();

                    responseJson.addProperty("success", true);
                    responseJson.addProperty("message", "Biometric status updated successfully.");

                    // Image handling
                    JsonObject imageInfo = new JsonObject();
                    String serverPath = req.getServletContext().getRealPath("");
                    String avatarImagePath = serverPath + File.separator + "AvatarImages" + File.separator + user.getMobile() + ".png";
                    File avatarFile = new File(avatarImagePath);

                    if (avatarFile.exists()) {
                        imageInfo.addProperty("Image_Found", true);
                        String imageUrl = req.getContextPath() + "/AvatarImages/" + user.getMobile() + ".png";
                        imageInfo.addProperty("avatar_image_url", imageUrl);
                    } else {
                        imageInfo.addProperty("Image_Found", false);
                        imageInfo.addProperty("avatar_letters", user.getName().substring(0, 2).toUpperCase());
                    }

                    responseJson.add("image_info", imageInfo);
                    responseJson.add("user", gson.toJsonTree(user));
                } else {
                    responseJson.addProperty("message", "Biometric Status not found.");
                }
            } else {
                responseJson.addProperty("message", "User not found.");
            }
        } catch (Exception e) {
            if (tx != null) {
                tx.rollback();
            }
            responseJson.addProperty("message", "An error occurred: " + e.getMessage());
        } finally {
            if (session != null) {
                session.close();
            }
        }

        resp.setContentType("application/json");
        resp.getWriter().write(gson.toJson(responseJson));
    }
}
