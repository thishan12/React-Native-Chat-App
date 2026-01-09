package controller;

import java.io.BufferedReader;
import java.io.IOException;
import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import com.google.gson.Gson;
import com.google.gson.JsonArray;
import com.google.gson.JsonObject;
import entity.Chat;
import entity.User;
import java.io.File;
import model.HibernateUtil;
import org.hibernate.Criteria;
import org.hibernate.Session;
import org.hibernate.Transaction;
import org.hibernate.criterion.Restrictions;

@WebServlet(name = "CheckContacts", urlPatterns = {"/CheckContacts"})
public class CheckContacts extends HttpServlet {

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        StringBuilder sb = new StringBuilder();
        String line;

        try (BufferedReader reader = req.getReader()) {
            while ((line = reader.readLine()) != null) {
                sb.append(line);
            }
        }

        Gson gson = new Gson();
        JsonArray contacts = gson.fromJson(sb.toString(), JsonArray.class);

        Session session = HibernateUtil.getSessionFactory().openSession();
        Transaction transaction = null;

        JsonObject responseJson = new JsonObject();
        JsonArray matchingContacts = new JsonArray();

        try {
            transaction = session.beginTransaction();

            if (contacts != null && contacts.size() > 0) {
                for (int i = 0; i < contacts.size(); i++) {

                    JsonObject contact = contacts.get(i).getAsJsonObject();

                    String name = contact.get("name").getAsString();
                    String phone = contact.get("phone").getAsString();

                    Criteria criteria1 = session.createCriteria(User.class);
                    criteria1.add(Restrictions.eq("mobile", phone));

                    JsonObject matchingContact = new JsonObject();

                    if (!criteria1.list().isEmpty()) {

                        User user = (User) criteria1.uniqueResult();

                        String serverPath = req.getServletContext().getRealPath("");
                        String avatarImagePath = serverPath + File.separator + "AvatarImages" + File.separator + phone + ".png";
                        File avatarFile = new File(avatarImagePath);

                        matchingContact.addProperty("other_user_id", user.getId());
                        matchingContact.addProperty("phone", user.getMobile());
                        matchingContact.addProperty("name", name);
                        matchingContact.addProperty("other_user_name", user.getName());
                        matchingContact.addProperty("other_user_status", user.getUser_status().getId());

                        if (avatarFile.exists()) {
                            matchingContact.addProperty("Image_Found", true);
                            String imageUrl = req.getContextPath() + "/AvatarImages/" + phone + ".png"; // Construct the image URL
                            matchingContact.addProperty("avatar_image_url", imageUrl); // Send the image URL
                        } else {
                            matchingContact.addProperty("Image_Found", false);
                            matchingContact.addProperty("avatar_letters", name.charAt(0) + " " + name.charAt(1));
                        }

                        matchingContacts.add(matchingContact);
                    }
                }

                if (matchingContacts.size() > 0) {
                    responseJson.addProperty("success", true);
                    responseJson.add("matchingContacts", matchingContacts);
                } else {
                    responseJson.addProperty("success", false);
                    responseJson.addProperty("message", "You have no contacts on chatter.");
                }
            } else {
                responseJson.addProperty("success", false);
                responseJson.addProperty("message", "No contacts received.");
            }

            transaction.commit();
        } catch (Exception e) {
            if (transaction != null) {
                transaction.rollback();
            }
            e.printStackTrace();
        } finally {
            session.close();
        }

        resp.setContentType("application/json");
        resp.getWriter().write(gson.toJson(responseJson));
    }
}
