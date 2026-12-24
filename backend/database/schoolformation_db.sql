-- phpMyAdmin SQL Dump
-- version 5.2.3deb1
-- https://www.phpmyadmin.net/
--
-- Hôte : localhost
-- Généré le : jeu. 24 déc. 2026 à 12:01
-- Version du serveur : 11.8.6-MariaDB-5ubuntu0.1 from Ubuntu
-- Version de PHP : 8.5.4

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de données : `schoolformation_bd`
--

-- --------------------------------------------------------

--
-- Structure de la table `students`
--

CREATE TABLE `students` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `email` varchar(50) NOT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `enrolled_at` date NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_uca1400_ai_ci;

--
-- Déchargement des données de la table `students`
--

INSERT INTO `students` (`id`, `name`, `email`, `phone`, `enrolled_at`, `created_at`) VALUES
(1, 'Rakoto Jean', 'rakoto@mail.mg', '0340000001', '2026-09-01', '2026-12-24 11:25:24'),
(2, 'Rasoa Hanta', 'rasoa@mail.mg', '0340000002', '2026-09-05', '2026-12-24 11:25:24'),
(3, 'Andry Rabe', 'andry@mail.mg', '0340000003', '2026-09-12', '2026-12-24 11:25:24'),
(4, 'Miora Razafy', 'miora@mail.mg', '0340000004', '2026-09-20', '2026-12-24 11:25:24'),
(5, 'Étudiant Postman Modifié', 'etudiant1798111535@mail.mg', '0349999999', '2026-12-24', '2026-12-24 11:25:35'),
(8, 'Étudiant Postman', 'etudiant1798113360@mail.mg', '0341234567', '2026-12-24', '2026-12-24 11:55:59');

--
-- Index pour les tables déchargées
--

--
-- Index pour la table `students`
--
ALTER TABLE `students`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `name` (`name`),
  ADD UNIQUE KEY `email` (`email`),
  ADD UNIQUE KEY `phone` (`phone`);

--
-- AUTO_INCREMENT pour les tables déchargées
--

--
-- AUTO_INCREMENT pour la table `students`
--
ALTER TABLE `students`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=17;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
