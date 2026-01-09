package controller;

import com.google.gson.Gson;
import com.google.gson.JsonArray;
import com.google.gson.JsonObject;
import entity.Chat;
import entity.User;
import entity.User_Status;
import java.io.File;
import java.io.IOException;
import java.text.SimpleDateFormat;
import java.util.List;
import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import model.HibernateUtil;
import org.hibernate.Criteria;
import org.hibernate.Session;
import org.hibernate.Transaction;
import org.hibernate.criterion.Order;
import org.hibernate.criterion.Projections;
import org.hibernate.criterion.Restrictions;

/**
 * Servlet for loading chat data.
 */
@WebServlet(name = "ChatLoad", urlPatterns = {"/ChatLoad"})
public class ChatLoad extends HttpServlet {

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        System.out.println("Requested ChatLoad servlet");
        Gson gson = new Gson();
        Session session = null;
        JsonObject responseJson = new JsonObject();
        JsonArray chatArray = new JsonArray();

        try {
            session = HibernateUtil.getSessionFactory().openSession();
            Transaction transaction = session.beginTransaction();

            String id = req.getParameter("Id");
            System.out.println("Received ID: " + id);
            if (id == null || id.isEmpty()) {
                responseJson.addProperty("success", false);
                responseJson.addProperty("message", "User ID is missing.");
                resp.setContentType("application/json");
                resp.getWriter().write(gson.toJson(responseJson));
                return;
            }

            User user = (User) session.get(User.class, Integer.parseInt(id));
            System.out.println("User found: " + (user != null));
            if (user == null) {
                responseJson.addProperty("success", false);
                responseJson.addProperty("message", "User not found.");
                resp.setContentType("application/json");
                resp.getWriter().write(gson.toJson(responseJson));
                return;
            }

            User_Status userStatus = (User_Status) session.get(User_Status.class, 1);
            if (userStatus != null) {
                user.setUser_status(userStatus);
                session.update(user);
            }

            Criteria criteria1 = session.createCriteria(User.class);
            criteria1.add(Restrictions.ne("id", user.getId()));
            List<User> usersList = criteria1.list();
            System.out.println("Number of other users found: " + usersList.size());

            boolean hasChats = false; // Track if any chats were found

            for (User otherUser : usersList) {
                Criteria criteria2 = session.createCriteria(Chat.class);
                criteria2.add(
                        Restrictions.or(
                                Restrictions.and(
                                        Restrictions.eq("from_user", user),
                                        Restrictions.eq("to_user", otherUser)
                                ),
                                Restrictions.and(
                                        Restrictions.eq("from_user", otherUser),
                                        Restrictions.eq("to_user", user)
                                )
                        )
                );
                Criteria criteria3 = session.createCriteria(Chat.class);
                criteria3.add(
                        Restrictions.and(
                                Restrictions.eq("from_user", otherUser),
                                Restrictions.eq("to_user", user),
                                Restrictions.eq("chat_status.id", 1)
                        )
                );
                criteria2.addOrder(Order.desc("id"));
                criteria2.setMaxResults(1);

                criteria3.setProjection(Projections.rowCount());
                Long unreadCount = (Long) criteria3.uniqueResult();

                
                
                List<Chat> chatList = criteria2.list();
                System.out.println("Number of chats found with " + otherUser.getName() + ": " + chatList.size());

                SimpleDateFormat dateFormat = new SimpleDateFormat("yyyy, MMM dd HH:mm");
                JsonObject chatItem = new JsonObject();

                if (!chatList.isEmpty()) {
                    hasChats = true; // Mark that we found chats

                    Chat latestChat = chatList.get(0);
                    chatItem.addProperty("other_user_id", otherUser.getId());
                    chatItem.addProperty("phone", otherUser.getMobile());
                    chatItem.addProperty("other_user_name", otherUser.getName());
                    chatItem.addProperty("other_user_status", otherUser.getUser_status().getId());
                    chatItem.addProperty("message", latestChat.getMessage());
                    chatItem.addProperty("date", dateFormat.format(latestChat.getDate_time()));
                    chatItem.addProperty("chat_status", latestChat.getChat_status().getId());
                    chatItem.addProperty("unread_chats", Long.valueOf(unreadCount));

                    // Check for avatar image
                    String serverPath = req.getServletContext().getRealPath("");
                    String avatarImagePath = serverPath + File.separator + "AvatarImages" + File.separator + otherUser.getMobile() + ".png";
                    System.out.println(avatarImagePath);
                    File avatarFile = new File(avatarImagePath);
                    System.out.println(avatarFile);
                    if (avatarFile.exists()) {
                        chatItem.addProperty("Image_Found", true);
                        String imageUrl = req.getContextPath() + "/AvatarImages/" + otherUser.getMobile() + ".png"; // Construct the image URL
                        chatItem.addProperty("avatar_image_url", imageUrl); // Send the image URL
                    } else {
                        chatItem.addProperty("Image_Found", false);
                        chatItem.addProperty("avatar_letters", otherUser.getName().substring(0, 2));
                    }

                    chatArray.add(chatItem);
                }
            }

            if (!hasChats) {
                responseJson.addProperty("message", "No Chats");
            }

            responseJson.add("chat_data", chatArray);
            responseJson.addProperty("success", true);
            transaction.commit();
        } catch (Exception e) {
            e.printStackTrace();
            responseJson.addProperty("success", false);
            responseJson.addProperty("message", "An error occurred: " + e.getMessage());
        } finally {
            if (session != null) {
                session.close();
            }
        }

        // Send the JSON response
        resp.setContentType("application/json");
        resp.getWriter().write(gson.toJson(responseJson));
    }
}
