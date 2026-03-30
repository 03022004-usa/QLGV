-- MySQL dump 10.13  Distrib 8.0.41, for Win64 (x86_64)
--
-- Host: localhost    Database: informatics_assess
-- ------------------------------------------------------
-- Server version	8.0.41

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `class_students`
--

DROP TABLE IF EXISTS `class_students`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `class_students` (
  `id` int NOT NULL AUTO_INCREMENT,
  `class_id` int NOT NULL,
  `student_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `student_code` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `class_id` (`class_id`),
  CONSTRAINT `class_students_ibfk_1` FOREIGN KEY (`class_id`) REFERENCES `classes` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=51 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `class_students`
--

LOCK TABLES `class_students` WRITE;
/*!40000 ALTER TABLE `class_students` DISABLE KEYS */;
INSERT INTO `class_students` VALUES (1,1,'Phạm Hoàng Anh','HS01001','2026-03-13 17:35:11','2026-03-13 17:35:11'),(2,1,'Vũ Minh Đức','HS01002','2026-03-13 17:35:11','2026-03-13 17:35:11'),(3,1,'Đỗ Thanh Hà','HS01003','2026-03-13 17:35:11','2026-03-13 17:35:11'),(4,1,'Ngô Quốc Huy','HS01004','2026-03-13 17:35:11','2026-03-13 17:35:11'),(5,1,'Bùi Thị Lan','HS01005','2026-03-13 17:35:11','2026-03-13 17:35:11'),(6,1,'Hoàng Văn Long','HS01006','2026-03-13 17:35:11','2026-03-13 17:35:11'),(7,1,'Lý Thị Mai','HS01007','2026-03-13 17:35:11','2026-03-13 17:35:11'),(8,1,'Đinh Tuấn Nam','HS01008','2026-03-13 17:35:11','2026-03-13 17:35:11'),(9,1,'Trịnh Hồng Ngọc','HS01009','2026-03-13 17:35:11','2026-03-13 17:35:11'),(10,1,'Dương Văn Phúc','HS01010','2026-03-13 17:35:11','2026-03-13 17:35:11'),(11,1,'Phan Thị Quỳnh','HS01011','2026-03-13 17:35:11','2026-03-13 17:35:11'),(12,1,'Tạ Minh Sơn','HS01012','2026-03-13 17:35:11','2026-03-13 17:35:11'),(13,1,'Hà Thị Trang','HS01013','2026-03-13 17:35:11','2026-03-13 17:35:11'),(14,1,'Lưu Đức Trung','HS01014','2026-03-13 17:35:11','2026-03-13 17:35:11'),(15,1,'Mai Văn Vinh','HS01015','2026-03-13 17:35:11','2026-03-13 17:35:11'),(16,2,'Cao Thị An','HS02001','2026-03-13 17:35:11','2026-03-13 17:35:11'),(17,2,'Châu Minh Bảo','HS02002','2026-03-13 17:35:11','2026-03-13 17:35:11'),(18,2,'Đặng Hồng Châu','HS02003','2026-03-13 17:35:11','2026-03-13 17:35:11'),(19,2,'Giang Văn Dũng','HS02004','2026-03-13 17:35:11','2026-03-13 17:35:11'),(20,2,'Huỳnh Thị Ên','HS02005','2026-03-13 17:35:11','2026-03-13 17:35:11'),(21,2,'Kiều Thanh Giang','HS02006','2026-03-13 17:35:11','2026-03-13 17:35:11'),(22,2,'Lâm Đức Hiếu','HS02007','2026-03-13 17:35:11','2026-03-13 17:35:11'),(23,2,'Mạc Thị Hương','HS02008','2026-03-13 17:35:11','2026-03-13 17:35:11'),(24,2,'Nguyễn Khánh Linh','HS02009','2026-03-13 17:35:11','2026-03-13 17:35:11'),(25,2,'Ông Văn Minh','HS02010','2026-03-13 17:35:11','2026-03-13 17:35:11'),(26,2,'Phùng Thị Nga','HS02011','2026-03-13 17:35:11','2026-03-13 17:35:11'),(27,2,'Quách Hoàng Phong','HS02012','2026-03-13 17:35:11','2026-03-13 17:35:11'),(28,3,'Trương Minh Quân','HS03001','2026-03-13 17:35:11','2026-03-13 17:35:11'),(29,3,'Uông Thị Thanh','HS03002','2026-03-13 17:35:11','2026-03-13 17:35:11'),(30,3,'Vương Đức Thịnh','HS03003','2026-03-13 17:35:11','2026-03-13 17:35:11'),(31,3,'Âu Hồng Vân','HS03004','2026-03-13 17:35:11','2026-03-13 17:35:11'),(32,3,'Bạch Thị Yến','HS03005','2026-03-13 17:35:11','2026-03-13 17:35:11'),(33,3,'Cù Văn An','HS03006','2026-03-13 17:35:11','2026-03-13 17:35:11'),(34,3,'Đoàn Minh Châu','HS03007','2026-03-13 17:35:11','2026-03-13 17:35:11'),(35,3,'Giáp Thị Diệu','HS03008','2026-03-13 17:35:11','2026-03-13 17:35:11'),(36,3,'Hồ Quang Hải','HS03009','2026-03-13 17:35:11','2026-03-13 17:35:11'),(37,3,'La Thị Kim','HS03010','2026-03-13 17:35:11','2026-03-13 17:35:11'),(38,4,'Nghiêm Văn Lộc','HS04001','2026-03-13 17:35:11','2026-03-13 17:35:11'),(39,4,'Ôn Thị Mỹ','HS04002','2026-03-13 17:35:11','2026-03-13 17:35:11'),(40,4,'Phí Đức Nhân','HS04003','2026-03-13 17:35:11','2026-03-13 17:35:11'),(41,4,'Sầm Thị Oanh','HS04004','2026-03-13 17:35:11','2026-03-13 17:35:11'),(42,4,'Tăng Minh Phát','HS04005','2026-03-13 17:35:11','2026-03-13 17:35:11'),(43,4,'Ung Thị Quyên','HS04006','2026-03-13 17:35:11','2026-03-13 17:35:11'),(44,4,'Vĩnh Đức Sáng','HS04007','2026-03-13 17:35:11','2026-03-13 17:35:11'),(45,4,'Xuân Thị Thảo','HS04008','2026-03-13 17:35:11','2026-03-13 17:35:11'),(46,4,'Bành Văn Uy','HS04009','2026-03-13 17:35:11','2026-03-13 17:35:11'),(47,4,'Cung Thị Vân','HS04010','2026-03-13 17:35:11','2026-03-13 17:35:11'),(48,4,'Đàm Minh Xuân','HS04011','2026-03-13 17:35:11','2026-03-13 17:35:11'),(49,4,'Giang Thị Yến','HS04012','2026-03-13 17:35:11','2026-03-13 17:35:11'),(50,4,'Hứa Đức Anh','HS04013','2026-03-13 17:35:11','2026-03-13 17:35:11');
/*!40000 ALTER TABLE `class_students` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `classes`
--

DROP TABLE IF EXISTS `classes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `classes` (
  `id` int NOT NULL AUTO_INCREMENT,
  `teacher_id` int NOT NULL,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `code` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `school_year` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `student_count` int DEFAULT '0',
  `status` enum('active','archived','deleted') COLLATE utf8mb4_unicode_ci DEFAULT 'active',
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `code` (`code`),
  UNIQUE KEY `code_2` (`code`),
  UNIQUE KEY `code_3` (`code`),
  UNIQUE KEY `code_4` (`code`),
  UNIQUE KEY `code_5` (`code`),
  UNIQUE KEY `code_6` (`code`),
  UNIQUE KEY `code_7` (`code`),
  UNIQUE KEY `code_8` (`code`),
  UNIQUE KEY `code_9` (`code`),
  KEY `teacher_id` (`teacher_id`),
  CONSTRAINT `classes_ibfk_1` FOREIGN KEY (`teacher_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `classes`
--

LOCK TABLES `classes` WRITE;
/*!40000 ALTER TABLE `classes` DISABLE KEYS */;
INSERT INTO `classes` VALUES (1,2,'12A1 - Tin học','TH12A1','2025-2026','Lớp Tin học 12A1, chương trình nâng cao',0,'deleted','2026-03-13 17:35:11','2026-03-14 16:12:36'),(2,2,'11A2 - Tin học','TH11A2','2025-2026','Lớp Tin học 11A2, chương trình cơ bản',0,'active','2026-03-13 17:35:11','2026-03-13 17:35:11'),(3,3,'10B1 - Toán','TOAN10B1','2025-2026','Lớp Toán 10B1',0,'active','2026-03-13 17:35:11','2026-03-13 17:35:11'),(4,4,'12C3 - Vật lý','VL12C3','2025-2026','Lớp Vật lý 12C3',0,'active','2026-03-13 17:35:11','2026-03-13 17:35:11');
/*!40000 ALTER TABLE `classes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `grade_records`
--

DROP TABLE IF EXISTS `grade_records`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `grade_records` (
  `id` int NOT NULL AUTO_INCREMENT,
  `sheet_id` int NOT NULL,
  `student_id` int NOT NULL,
  `score` float DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `sheet_id` (`sheet_id`),
  KEY `student_id` (`student_id`),
  CONSTRAINT `grade_records_ibfk_17` FOREIGN KEY (`sheet_id`) REFERENCES `grade_sheets` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `grade_records_ibfk_18` FOREIGN KEY (`student_id`) REFERENCES `class_students` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=80 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `grade_records`
--

LOCK TABLES `grade_records` WRITE;
/*!40000 ALTER TABLE `grade_records` DISABLE KEYS */;
INSERT INTO `grade_records` VALUES (1,1,1,9,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(2,1,2,8,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(3,1,3,5.7,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(4,1,4,6.4,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(5,1,5,8,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(6,1,6,8.9,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(7,1,7,5.3,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(8,1,8,5,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(9,1,9,7.6,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(10,1,10,8.4,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(11,1,11,4.9,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(12,1,12,8.1,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(13,1,13,4.6,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(14,1,14,5.9,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(15,1,15,6,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(16,2,1,7.1,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(17,2,2,3.8,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(18,2,3,9.4,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(19,2,4,6.8,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(20,2,5,4.7,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(21,2,6,6.7,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(22,2,7,5.3,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(23,2,8,7.2,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(24,2,9,3.5,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(25,2,10,9.3,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(26,2,11,7.9,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(27,2,12,4.4,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(28,2,13,6.8,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(29,2,14,8.1,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(30,2,15,8.9,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(31,3,1,8,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(32,3,2,4,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(33,3,3,9.3,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(34,3,4,8.9,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(35,3,5,7.2,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(36,3,6,8.9,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(37,3,7,6.1,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(38,3,8,8.6,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(39,3,9,5.9,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(40,3,10,8.3,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(41,3,11,7.3,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(42,3,12,3.8,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(43,3,13,7,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(44,3,14,9.2,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(45,3,15,5.1,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(46,4,16,5.5,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(47,4,17,6.3,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(48,4,18,6.5,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(49,4,19,8.7,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(50,4,20,5.1,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(51,4,21,5.1,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(52,4,22,5.1,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(53,4,23,9.4,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(54,4,24,9.3,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(55,4,25,6.7,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(56,4,26,5.9,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(57,4,27,9.1,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(58,5,16,5.4,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(59,5,17,7.1,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(60,5,18,9.7,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(61,5,19,9.4,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(62,5,20,6.2,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(63,5,21,5.3,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(64,5,22,5.1,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(65,5,23,7.2,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(66,5,24,8.1,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(67,5,25,9.5,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(68,5,26,8.3,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(69,5,27,6.7,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(70,6,28,6,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(71,6,29,9.2,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(72,6,30,6.1,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(73,6,31,5.7,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(74,6,32,3.5,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(75,6,33,8.2,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(76,6,34,8.7,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(77,6,35,4.9,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(78,6,36,3.2,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(79,6,37,7.8,'2026-03-13 17:35:11','2026-03-13 17:35:11');
/*!40000 ALTER TABLE `grade_records` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `grade_sheets`
--

DROP TABLE IF EXISTS `grade_sheets`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `grade_sheets` (
  `id` int NOT NULL AUTO_INCREMENT,
  `class_id` int NOT NULL,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `type` enum('15min','1period','midterm','final','other') COLLATE utf8mb4_unicode_ci DEFAULT 'other',
  `max_score` float DEFAULT '10',
  `file_name` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `class_id` (`class_id`),
  CONSTRAINT `grade_sheets_ibfk_1` FOREIGN KEY (`class_id`) REFERENCES `classes` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `grade_sheets`
--

LOCK TABLES `grade_sheets` WRITE;
/*!40000 ALTER TABLE `grade_sheets` DISABLE KEYS */;
INSERT INTO `grade_sheets` VALUES (1,1,'Kiểm tra 15 phút - Tuần 3','15min',10,NULL,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(2,1,'Kiểm tra 1 tiết - Chương 1','1period',10,NULL,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(3,1,'Giữa kỳ 1','midterm',10,NULL,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(4,2,'Kiểm tra 15 phút - Tuần 5','15min',10,NULL,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(5,2,'Kiểm tra 1 tiết - Chương 2','1period',10,NULL,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(6,3,'Kiểm tra Giữa kỳ','midterm',10,NULL,'2026-03-13 17:35:11','2026-03-13 17:35:11');
/*!40000 ALTER TABLE `grade_sheets` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `notifications`
--

DROP TABLE IF EXISTS `notifications`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `notifications` (
  `id` int NOT NULL AUTO_INCREMENT,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `content` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `target_role` enum('all','admin','teacher') COLLATE utf8mb4_unicode_ci DEFAULT 'all',
  `created_by` int NOT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `created_by` (`created_by`),
  CONSTRAINT `notifications_ibfk_1` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `notifications`
--

LOCK TABLES `notifications` WRITE;
/*!40000 ALTER TABLE `notifications` DISABLE KEYS */;
INSERT INTO `notifications` VALUES (1,'Chào mừng đến với EduAssess','Hệ thống quản lý giáo dục EduAssess đã sẵn sàng phục vụ. Chúc quý thầy cô sử dụng hiệu quả!','all',1,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(2,'Cập nhật tính năng mới: Phân tích điểm','Tính năng phân tích điểm số với biểu đồ trực quan đã được cập nhật. Giáo viên có thể so sánh nhiều lớp và bài kiểm tra cùng lúc.','teacher',1,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(3,'Bảo trì hệ thống 20/03/2026','Hệ thống sẽ bảo trì từ 22:00 - 23:00 ngày 20/03/2026. Vui lòng lưu công việc trước thời gian này.','all',1,'2026-03-13 17:35:11','2026-03-13 17:35:11');
/*!40000 ALTER TABLE `notifications` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `reports`
--

DROP TABLE IF EXISTS `reports`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `reports` (
  `id` int NOT NULL AUTO_INCREMENT,
  `reporter_id` int NOT NULL,
  `content_type` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `content_id` int NOT NULL,
  `reason` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` enum('pending','reviewed','resolved','dismissed') COLLATE utf8mb4_unicode_ci DEFAULT 'pending',
  `admin_note` text COLLATE utf8mb4_unicode_ci,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `reporter_id` (`reporter_id`),
  CONSTRAINT `reports_ibfk_1` FOREIGN KEY (`reporter_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `reports`
--

LOCK TABLES `reports` WRITE;
/*!40000 ALTER TABLE `reports` DISABLE KEYS */;
INSERT INTO `reports` VALUES (1,1,'class',1,'Lớp học có nội dung không phù hợp, cần kiểm tra lại tài liệu được chia sẻ.','pending',NULL,'2026-03-14 16:04:58','2026-03-14 16:04:58'),(2,1,'user',2,'Người dùng sử dụng ngôn ngữ không phù hợp trong phần mô tả lớp học.','pending',NULL,'2026-03-14 16:04:58','2026-03-14 16:04:58'),(3,2,'rubric',1,'Rubric chứa tiêu chí đánh giá không chính xác, có thể gây nhầm lẫn cho giáo viên khác.','pending',NULL,'2026-03-14 16:04:58','2026-03-14 16:04:58'),(4,2,'grade_sheet',1,'Bảng điểm có dữ liệu bất thường, điểm số vượt quá thang điểm cho phép.','reviewed',NULL,'2026-03-14 16:04:58','2026-03-14 16:04:58'),(5,1,'class',2,'Lớp học trùng lặp, có 2 lớp cùng tên và cùng mã lớp.','resolved','Đã xóa lớp trùng lặp.','2026-03-14 16:04:58','2026-03-14 16:04:58'),(6,3,'user',3,'Tài khoản có dấu hiệu truy cập trái phép, đăng nhập từ nhiều IP khác nhau trong thời gian ngắn.','dismissed','Đã kiểm tra, người dùng sử dụng VPN.','2026-03-14 16:04:58','2026-03-14 16:04:58'),(7,1,'rubric',2,'Rubric sao chép từ nguồn bên ngoài mà không ghi nguồn tham khảo.','pending',NULL,'2026-03-14 16:04:58','2026-03-14 16:04:58'),(8,2,'class',3,'Giáo viên chia sẻ đáp án bài kiểm tra công khai trong mô tả lớp.','pending',NULL,'2026-03-14 16:04:58','2026-03-14 16:04:58');
/*!40000 ALTER TABLE `reports` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `rubric_criteria`
--

DROP TABLE IF EXISTS `rubric_criteria`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `rubric_criteria` (
  `id` int NOT NULL AUTO_INCREMENT,
  `rubric_id` int NOT NULL,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `max_score` float NOT NULL,
  `levels` json DEFAULT NULL COMMENT 'JSON array of {level, description, score}',
  `sort_order` int DEFAULT '0',
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `rubric_id` (`rubric_id`),
  CONSTRAINT `rubric_criteria_ibfk_1` FOREIGN KEY (`rubric_id`) REFERENCES `rubrics` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `rubric_criteria`
--

LOCK TABLES `rubric_criteria` WRITE;
/*!40000 ALTER TABLE `rubric_criteria` DISABLE KEYS */;
INSERT INTO `rubric_criteria` VALUES (1,1,'Nội dung','Đánh giá tính đầy đủ, chính xác của nội dung',30,'[{\"level\": \"Xuất sắc\", \"score\": 30, \"description\": \"Nội dung đầy đủ, chính xác, sáng tạo\"}, {\"level\": \"Tốt\", \"score\": 24, \"description\": \"Nội dung đầy đủ, chính xác\"}, {\"level\": \"Đạt\", \"score\": 18, \"description\": \"Nội dung cơ bản đầy đủ\"}, {\"level\": \"Chưa đạt\", \"score\": 8, \"description\": \"Nội dung thiếu hoặc sai\"}]',0,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(2,1,'Giao diện','Đánh giá thiết kế, bố cục, thẩm mỹ',25,'[{\"level\": \"Xuất sắc\", \"score\": 25, \"description\": \"Giao diện đẹp, chuyên nghiệp, responsive\"}, {\"level\": \"Tốt\", \"score\": 20, \"description\": \"Giao diện đẹp, bố cục hợp lý\"}, {\"level\": \"Đạt\", \"score\": 15, \"description\": \"Giao diện chấp nhận được\"}, {\"level\": \"Chưa đạt\", \"score\": 5, \"description\": \"Giao diện xấu, khó sử dụng\"}]',1,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(3,1,'Kỹ thuật','Đánh giá code, cấu trúc, tối ưu',25,'[{\"level\": \"Xuất sắc\", \"score\": 25, \"description\": \"Code sạch, tối ưu, có sử dụng framework\"}, {\"level\": \"Tốt\", \"score\": 20, \"description\": \"Code tốt, cấu trúc rõ ràng\"}, {\"level\": \"Đạt\", \"score\": 15, \"description\": \"Code chạy được, cấu trúc cơ bản\"}, {\"level\": \"Chưa đạt\", \"score\": 5, \"description\": \"Code lỗi nhiều, không có cấu trúc\"}]',2,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(4,1,'Thuyết trình','Đánh giá kỹ năng trình bày, bảo vệ sản phẩm',20,'[{\"level\": \"Xuất sắc\", \"score\": 20, \"description\": \"Trình bày lưu loát, trả lời tốt câu hỏi\"}, {\"level\": \"Tốt\", \"score\": 16, \"description\": \"Trình bày rõ ràng\"}, {\"level\": \"Đạt\", \"score\": 12, \"description\": \"Trình bày được nhưng chưa tự tin\"}, {\"level\": \"Chưa đạt\", \"score\": 4, \"description\": \"Không trình bày được\"}]',3,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(5,2,'Nội dung trình bày','Tính logic, đầy đủ của nội dung',40,'[{\"level\": \"Xuất sắc\", \"score\": 40, \"description\": \"Logic chặt chẽ, đầy đủ, có dẫn chứng\"}, {\"level\": \"Tốt\", \"score\": 30, \"description\": \"Nội dung tốt, có cấu trúc\"}, {\"level\": \"Đạt\", \"score\": 20, \"description\": \"Nội dung cơ bản\"}, {\"level\": \"Chưa đạt\", \"score\": 10, \"description\": \"Nội dung sơ sài\"}]',0,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(6,2,'Kỹ năng trình bày','Giọng nói, ngôn ngữ cơ thể, giao tiếp mắt',30,'[{\"level\": \"Xuất sắc\", \"score\": 30, \"description\": \"Tự tin, thu hút, tương tác tốt\"}, {\"level\": \"Tốt\", \"score\": 22, \"description\": \"Rõ ràng, tự tin\"}, {\"level\": \"Đạt\", \"score\": 15, \"description\": \"Trình bày được nhưng còn lúng túng\"}, {\"level\": \"Chưa đạt\", \"score\": 5, \"description\": \"Đọc nguyên văn, không giao tiếp\"}]',1,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(7,2,'Slide trình chiếu','Thiết kế, hình ảnh, bố cục slide',30,'[{\"level\": \"Xuất sắc\", \"score\": 30, \"description\": \"Slide đẹp, chuyên nghiệp, hỗ trợ tốt\"}, {\"level\": \"Tốt\", \"score\": 22, \"description\": \"Slide rõ ràng, dễ theo dõi\"}, {\"level\": \"Đạt\", \"score\": 15, \"description\": \"Slide cơ bản\"}, {\"level\": \"Chưa đạt\", \"score\": 5, \"description\": \"Slide quá nhiều chữ hoặc quá đơn giản\"}]',2,'2026-03-13 17:35:11','2026-03-13 17:35:11');
/*!40000 ALTER TABLE `rubric_criteria` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `rubrics`
--

DROP TABLE IF EXISTS `rubrics`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `rubrics` (
  `id` int NOT NULL AUTO_INCREMENT,
  `teacher_id` int NOT NULL,
  `class_id` int DEFAULT NULL,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `teacher_id` (`teacher_id`),
  KEY `class_id` (`class_id`),
  CONSTRAINT `rubrics_ibfk_17` FOREIGN KEY (`teacher_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `rubrics_ibfk_18` FOREIGN KEY (`class_id`) REFERENCES `classes` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `rubrics`
--

LOCK TABLES `rubrics` WRITE;
/*!40000 ALTER TABLE `rubrics` DISABLE KEYS */;
INSERT INTO `rubrics` VALUES (1,2,1,'Rubric đánh giá dự án Website','Rubric đánh giá sản phẩm dự án cuối kỳ - Thiết kế website','2026-03-13 17:35:11','2026-03-13 17:35:11'),(2,2,NULL,'Rubric đánh giá bài thuyết trình','Dùng chung cho nhiều lớp - Đánh giá kỹ năng thuyết trình','2026-03-13 17:35:11','2026-03-13 17:35:11');
/*!40000 ALTER TABLE `rubrics` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `system_configs`
--

DROP TABLE IF EXISTS `system_configs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `system_configs` (
  `id` int NOT NULL AUTO_INCREMENT,
  `key` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `value` text COLLATE utf8mb4_unicode_ci,
  `description` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `key` (`key`),
  UNIQUE KEY `key_2` (`key`),
  UNIQUE KEY `key_3` (`key`),
  UNIQUE KEY `key_4` (`key`),
  UNIQUE KEY `key_5` (`key`),
  UNIQUE KEY `key_6` (`key`),
  UNIQUE KEY `key_7` (`key`),
  UNIQUE KEY `key_8` (`key`),
  UNIQUE KEY `key_9` (`key`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `system_configs`
--

LOCK TABLES `system_configs` WRITE;
/*!40000 ALTER TABLE `system_configs` DISABLE KEYS */;
INSERT INTO `system_configs` VALUES (1,'smtp_host','smtp.gmail.com','SMTP Host','2026-03-13 17:35:11','2026-03-13 17:35:11'),(2,'smtp_port','587','SMTP Port','2026-03-13 17:35:11','2026-03-13 17:35:11'),(3,'smtp_user','','SMTP User','2026-03-13 17:35:11','2026-03-13 17:35:11'),(4,'session_timeout','60','Thời hạn phiên (phút)','2026-03-13 17:35:11','2026-03-13 17:35:11'),(5,'max_upload_size','10','Giới hạn upload (MB)','2026-03-13 17:35:11','2026-03-13 17:35:11'),(6,'log_retention_days','90','Lưu log (ngày)','2026-03-13 17:35:11','2026-03-13 17:35:11');
/*!40000 ALTER TABLE `system_configs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `system_logs`
--

DROP TABLE IF EXISTS `system_logs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `system_logs` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int DEFAULT NULL,
  `action` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `details` text COLLATE utf8mb4_unicode_ci,
  `ip_address` varchar(45) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `user_agent` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `system_logs_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `system_logs`
--

LOCK TABLES `system_logs` WRITE;
/*!40000 ALTER TABLE `system_logs` DISABLE KEYS */;
INSERT INTO `system_logs` VALUES (1,1,'LOGIN','{\"method\":\"email\"}','::1','Mozilla/5.0 (Linux; Android 6.0; Nexus 5 Build/MRA58N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/146.0.0.0 Mobile Safari/537.36','2026-03-14 16:04:07','2026-03-14 16:04:07'),(2,2,'LOGIN','{\"method\":\"email\"}','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/146.0.0.0 Safari/537.36','2026-03-14 16:08:15','2026-03-14 16:08:15'),(3,1,'LOGIN','{\"method\":\"email\"}','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/146.0.0.0 Safari/537.36','2026-03-14 16:09:42','2026-03-14 16:09:42'),(4,2,'LOGIN','{\"method\":\"email\"}','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/146.0.0.0 Safari/537.36','2026-03-14 16:12:15','2026-03-14 16:12:15');
/*!40000 ALTER TABLE `system_logs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `email` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `full_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `avatar` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `school` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `department` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `role` enum('admin','teacher') COLLATE utf8mb4_unicode_ci DEFAULT 'teacher',
  `status` enum('active','inactive','pending') COLLATE utf8mb4_unicode_ci DEFAULT 'pending',
  `google_id` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `email_verified` tinyint(1) DEFAULT '0',
  `otp_code` varchar(6) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `otp_expires` datetime DEFAULT NULL,
  `reset_token` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `reset_token_expires` datetime DEFAULT NULL,
  `last_login` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`),
  UNIQUE KEY `email_2` (`email`),
  UNIQUE KEY `email_3` (`email`),
  UNIQUE KEY `email_4` (`email`),
  UNIQUE KEY `email_5` (`email`),
  UNIQUE KEY `email_6` (`email`),
  UNIQUE KEY `email_7` (`email`),
  UNIQUE KEY `email_8` (`email`),
  UNIQUE KEY `email_9` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'admin@eduassess.vn','$2b$12$6PmR2VTamqAZgiDSHxcrYO80/Ki7B.8a9B3qZ72.cazssKItbcuma','Quản trị viên',NULL,'Hệ thống EduAssess','Quản trị','admin','active',NULL,1,NULL,NULL,NULL,NULL,'2026-03-14 16:09:42','2026-03-13 17:35:11','2026-03-14 16:09:42'),(2,'nguyenvana@gmail.com','$2b$12$HY1RZUOPLSiSj6Ye31hWwO0CWmG8GsLhKT/hyWWbjMkwiIQJHF1u.','Nguyễn Văn A',NULL,'THPT Nguyễn Huệ','Tin học','teacher','active',NULL,1,NULL,NULL,NULL,NULL,'2026-03-14 16:12:15','2026-03-13 17:35:11','2026-03-14 16:12:15'),(3,'tranthib@gmail.com','$2b$12$HY1RZUOPLSiSj6Ye31hWwO0CWmG8GsLhKT/hyWWbjMkwiIQJHF1u.','Trần Thị B',NULL,'THPT Lê Lợi','Toán','teacher','active',NULL,1,NULL,NULL,NULL,NULL,NULL,'2026-03-13 17:35:11','2026-03-13 17:35:11'),(4,'leminhc@gmail.com','$2b$12$HY1RZUOPLSiSj6Ye31hWwO0CWmG8GsLhKT/hyWWbjMkwiIQJHF1u.','Lê Minh C',NULL,'THPT Trần Phú','Vật lý','teacher','active',NULL,1,NULL,NULL,NULL,NULL,NULL,'2026-03-13 17:35:11','2026-03-13 17:35:11');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-03-14 23:31:14
