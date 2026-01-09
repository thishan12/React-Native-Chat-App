package entity;

import java.io.Serializable;
import java.util.Date;
import javax.persistence.Column;
import javax.persistence.Entity;
import javax.persistence.GeneratedValue;
import javax.persistence.GenerationType;
import javax.persistence.Id;
import javax.persistence.JoinColumn;
import javax.persistence.ManyToOne;
import javax.persistence.Table;

@Entity
@Table(name = "user")
public class User implements Serializable {

    @Id
    @Column(name = "id")
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private int id;

    @Column(name = "mobile", length = 15, nullable = false)
    private String mobile;

    @Column(name = "name", length = 75, nullable = false)
    private String name;

    @Column(name = "nickname", length = 45, nullable = true)
    private String nickname;

    @Column(name = "about", length = 45, nullable = false)
    private String about;

    @Column(name = "email", length = 45, nullable = false)
    private String email;

    @Column(name = "countrycode", length = 5, nullable = false)
    private String countrycode;

    @Column(name = "password", length = 10, nullable = false)
    private String password;

    @Column(name = "registered_date_time", nullable = false)
    private Date registered_date_time;

    @ManyToOne
    @JoinColumn(name = "biometric_status_id")
    private Biometric_Status biometric_status;

    @ManyToOne
    @JoinColumn(name = "user_status_id")
    private User_Status user_status;

    /**
     * @return the id
     */
    public int getId() {
        return id;
    }

    /**
     * @param id the id to set
     */
    public void setId(int id) {
        this.id = id;
    }

    /**
     * @return the user_status
     */
    public User_Status getUser_status() {
        return user_status;
    }

    /**
     * @param user_status the user_status to set
     */
    public void setUser_status(User_Status user_status) {
        this.user_status = user_status;
    }

    /**
     * @return the mobile
     */
    public String getMobile() {
        return mobile;
    }

    /**
     * @param mobile the mobile to set
     */
    public void setMobile(String mobile) {
        this.mobile = mobile;
    }

    /**
     * @return the name
     */
    public String getName() {
        return name;
    }

    /**
     * @param name the name to set
     */
    public void setName(String name) {
        this.name = name;
    }

    /**
     * @return the nickname
     */
    public String getNickname() {
        return nickname;
    }

    /**
     * @param nickname the nickname to set
     */
    public void setNickname(String nickname) {
        this.nickname = nickname;
    }

    /**
     * @return the birthday
     */

    public String getAbout() {
        return about;
    }

    /**
     * @param about the about to set
     */
    public void setAbout(String about) {
        this.about = about;
    }

    /**
     * @return the email
     */
    public String getEmail() {
        return email;
    }

    /**
     * @param email the email to set
     */
    public void setEmail(String email) {
        this.email = email;
    }

    /**
     * @return the countrycode
     */
    public String getCountrycode() {
        return countrycode;
    }

    /**
     * @param countrycode the countrycode to set
     */
    public void setCountrycode(String countrycode) {
        this.countrycode = countrycode;
    }

    /**
     * @return the password
     */
    public String getPassword() {
        return password;
    }

    /**
     * @param password the password to set
     */
    public void setPassword(String password) {
        this.password = password;
    }

    /**
     * @return the registered_date_time
     */
    public Date getRegistered_date_time() {
        return registered_date_time;
    }

    /**
     * @param registered_date_time the registered_date_time to set
     */
    public void setRegistered_date_time(Date registered_date_time) {
        this.registered_date_time = registered_date_time;
    }

    /**
     * @return the biometric_status
     */
    public Biometric_Status getBiometric_status() {
        return biometric_status;
    }

    /**
     * @param biometric_status the biometric_status to set
     */
    public void setBiometric_status(Biometric_Status biometric_status) {
        this.biometric_status = biometric_status;
    }

    public User() {
    }
}
